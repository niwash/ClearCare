# ClearCare on AWS

ClearCare runs in one AWS account in eu-north-1, the region AWS assigned to the account. The site and the API are ECS services on Fargate behind one load balancer. The pipeline, the migrations and restores run as one-off Fargate tasks. The database is RDS PostgreSQL 18.6. DNS stays at Cloudflare. Vercel keeps building the site for pull-request previews and for `main` (clear-care-nine.vercel.app); both read the production API, so they are previews of the site, not a separate environment.

| Path | Contents |
| --- | --- |
| `bootstrap/` | The S3 bucket for the Terraform state, created once |
| `live/` | Everything else, one file per concern |
| `live/rds-ca/` | The RDS certificate bundle the database clients check the server against |
| `cognito/` | The account pool for public sign-up and sign-in, one folder per environment |
| `migrate/Dockerfile` | Flyway with the migrations in `db/`, under the run lock (ADR-0022) |
| `bin/` | The scripts the workflows and the operator run |

The images are built from `api/Dockerfile`, `web/clearcare/Dockerfile`, `pipeline/Dockerfile` and `migrate/Dockerfile`. The workflows are `.github/workflows/aws-*.yml`.

The commands below need Terraform 1.17, the AWS CLI v2, jq, curl and bash, and credentials for the account with write access. Each block starts in the repository's root folder. The workflows need no AWS access from the person who runs them.

## Who owns what

Terraform owns the infrastructure and every task-definition setting. The deploy workflow owns which image runs and which pipeline revision the schedules start. It records them in the SSM parameters `/clearcare/image/<name>` and `/clearcare/release/pipeline`. Terraform reads those records back, so an apply never brings back an older image or moves the schedules. A setting that Terraform changes in a task definition reaches the services and the schedules at the next deploy.

Two switches in `terraform.tfvars` say what may change the database. Both start as `false`:

- `deploys_enabled`: the deploy and migrate workflows. Turn it on once the database has its roles and its data (First apply, step 9).
- `pipeline_enabled`: the pipeline's schedule and the run-pipeline workflow. Turn it on as the last step in Pipeline state, below.

## Create the state bucket

Once per account, with the account id in a variable for the commands below:

```sh
ACCOUNT_ID=123456789012
cd infra/aws/bootstrap
terraform init
terraform apply -var "account_id=$ACCOUNT_ID"
aws s3 cp terraform.tfstate "s3://$(terraform output -raw state_bucket)/bootstrap/terraform.tfstate"
```

The last command keeps a copy of this folder's state in the bucket it describes. To change the bucket later, copy the state back first.

## First apply

Terraform and the scripts in `bin/` use the AWS CLI's credentials, so select this account's profile first, for example `export AWS_PROFILE=clearcare`; rejected credentials usually mean another profile was picked up.

The task definitions need images, and the images need the repositories and the build role. The database needs its roles and its data before anything migrates it. So the first apply comes in steps.

1. Copy `infra/aws/live/terraform.tfvars.example` to `infra/aws/live/terraform.tfvars` and fill it in. Leave the zero digests and both switches `false` for now.
2. Initialise, then create the repositories, the build role and the certificate:

   ```sh
   cd infra/aws/live
   terraform init -backend-config="bucket=clearcare-terraform-state-$ACCOUNT_ID"
   terraform apply -target=aws_iam_role_policy.github_build -target=aws_acm_certificate.public
   terraform output certificate_validation_records
   ```

3. Add each validation record in Cloudflare as a CNAME, DNS only. Keep them: ACM checks them again when it renews the certificate.
4. Set the repository variable `AWS_ACCOUNT_ID` in GitHub (Settings, Secrets and variables, Actions, Variables). Until it is set, the AWS workflows skip their jobs.
5. Build the images: the next push to `main` does it once the checks pass, or re-run the latest Checks run on `main`. The build does not deploy while deploys are off. Then read the digests:

   ```sh
   COMMIT=$(git rev-parse origin/main)
   for image in api web pipeline migrate; do
     aws ecr describe-images --repository-name "clearcare/$image" \
         --image-ids "imageTag=sha-$COMMIT" --query 'imageDetails[0].imageDigest' --output text
   done
   ```

6. Put the digests in `terraform.tfvars` and apply everything from `infra/aws/live`: `terraform apply`. It waits until ACM has issued the certificate. Until step 10 the API's tasks cannot start, and its no-healthy-target alarm is on.
7. Set the database passwords and create the roles with `infra/aws/bin/create-roles` (Database passwords and roles, below).
8. Restore the production dump (Dumps and restore, below). It brings the schema and its Flyway history, so no migration runs before it.
9. Check the restored data. Then set `deploys_enabled = true` and apply.
10. Run the AWS deploy workflow for the commit. Flyway applies only the migrations the dump lacks, and the smoke check tests both hostnames through the load balancer.
11. Only once that passes, point the API hostname at `terraform output -raw load_balancer_dns_name` with a CNAME record in Cloudflare. Until then the site in AWS still fetches its data through the API hostname, from wherever that points.
12. Once the new record is visible, run `infra/aws/bin/smoke-check` again. The site in AWS now reads the API in AWS.
13. Only if that passes, point the site hostname at the load balancer too.

Each address in `alert_emails` gets an email from AWS and must confirm the subscription before any alarm reaches it.

A database for trying things out is different: it can start empty, with `deploys_enabled = true` from the start, and the first deploy applies every migration.

## Accounts (Cognito)

Public accounts live in a Cognito user pool, one root per environment: `cognito/development` and `cognito/production` both call `modules/cognito`. The development root creates the pool, its sign-in domain and one confidential app client for the site to sign in with. `domain_prefix` comes from `terraform.tfvars` because Cognito requires the name to be globally unique.

| Pool output | Container variable |
| --- | --- |
| `issuer` | `AUTH_COGNITO_ISSUER` |
| `client_id` | `AUTH_COGNITO_ID` |
| `client_secret` | `AUTH_COGNITO_SECRET` |
| `domain` | `COGNITO_DOMAIN` |
| `user_pool_id` | `CLEARCARE_COGNITO_USER_POOL_ID` (pipeline) |

```sh
cd infra/aws/cognito/development
terraform init -backend-config="bucket=clearcare-terraform-state-$ACCOUNT_ID"
terraform apply
terraform output -raw client_secret
```

The sign-in domain runs **managed login version 2**, with one branding style for the app client. Both roots get it, so the development pool and production look the same.

Version 2 is what the branding editor edits. The classic version 1 cannot be branded beyond a logo and a stylesheet, which is why the module moved: sign-in, sign-up, address confirmation and password reset are one set of screens, and branding them covers all four flows at once.

The style is the ClearCare design: a soft gradient on the left two fifths with the form over it, and a solid blue panel on the right three fifths carrying a headline, one line of copy and four points.

Managed login draws one form and no copy of its own, so the two panels and their words are a picture: `modules/cognito/assets/page-background-light.png` and `page-background-dark.png`, sent as the `PAGE_BACKGROUND` asset for each colour mode. The form is set to the start of the page so it sits over the gradient half, the footer is off, the header carries only the wordmark, and the display mode follows the visitor's device. The settings document is Cognito's own merged export with only those values changed, so the wording, the font and the password rules are as Cognito ships them.

The words and colours live in `page-background-light.html` and `page-background-dark.html`; the comment at the top of either file has the command that re-renders both images. The header band above the form is the site's wordmark over its motto (`assets/header-logo.png`, from `assets/header-logo.html`) on the brand band, which is the only branding a phone gets: managed login drops the page background below about 500px, so without it the phone shows a form with nothing saying whose it is.

The split is proportional and the form is a fixed width, so the two only clear each other while the page is wider than the picture's 16:9. On 16:9 and wider, from about 1210px, the card sits wholly on the gradient. On squarer screens the cover scale crops the left edge inwards: at 1280 x 1024 the card crosses onto the panel by about 25px, though the panel copy stays clear of it. Below about 500px managed login drops the page background entirely and the form sits on its own colour, full width.

Cognito serves the discovery document on the pool's issuer, not on the login domain, so ask it there:

```sh
curl -s -o /dev/null -w '%{http_code}\n' \
    "$(terraform output -raw issuer)/.well-known/openid-configuration"
```

Callback and logout URLs are matched exactly, so a Vercel preview address has to be registered in `web_origin` before that preview can sign anyone in.

No pool exists in the project account yet. Until one does, development runs against a pool in a personal test account, with its state kept in this folder rather than in the bucket; `account_id` names that account in the operator's own `terraform.tfvars`. Creating the pool in the project account is a one-off apply from this folder once the bucket exists.

### Production pool

`cognito/production` is the same module with four differences: the state key is `cognito-prod/terraform.tfstate`, the URLs come from the public origin, `deletion_protection` is `ACTIVE` so an apply cannot remove the accounts, and account mail goes through SES rather than Cognito's own sender, which AWS caps at 50 emails a day.

| Input | What it is | Who supplies it |
| --- | --- | --- |
| `account_id` | Account that owns the pool; the provider refuses to run anywhere else | The project account, once it exists |
| `web_origin` | The address visitors use, no trailing slash | The deployment |
| `domain_prefix` | First label of the login domain, global and permanent | Chosen once, kept in `terraform.tfvars` |
| `ses_domain`, `from_email_address` | Sending domain and the From line | The domain's owner |

Before sign-up works in public, three things have to be true: the DKIM records from `terraform output ses_dkim_tokens` are published and verified in SES, the account is out of the SES sandbox, and `web_origin` matches the address in the browser exactly — Cognito matches callback and logout URLs character for character.

Sign-up abuse is watched by hand for now. The [account deletion runbook](../../docs/operations/account_deletion.md) lists the signals to watch and how to stop sign-ups while preserving sign-in. See the [go-live smoke test](../../docs/operations/live_smoke_test.md) and [rollback runbook](../../docs/operations/rollback.md).

### Switching public accounts on

The site reaches the pool through its environment, and the web task in `live` owns that. Nothing about the site changes at build time, so the image can ship months before the pool exists: with the variables missing the account controls are hidden and `/api/auth/*` answers 503.

When the pool does exist:

```sh
cd infra/aws/cognito/production
terraform output -raw issuer                    # cognito_issuer in live/terraform.tfvars
terraform output -raw client_id                 # cognito_client_id
terraform output -raw domain                    # cognito_domain
terraform output -raw client_secret             # the client secret below, kept out of the shell history
terraform output -raw user_pool_id              # cognito_user_pool_id for user alerts
```

```hcl
# infra/aws/live/terraform.tfvars
cognito_issuer     = "https://cognito-idp.eu-north-1.amazonaws.com/eu-north-1_..."
cognito_client_id  = "..."
cognito_domain     = "https://clearcare-prod....auth.eu-north-1.amazoncognito.com"
accounts_enabled   = true
```

```sh
# All three secrets exist from the first apply, with no value. Set them, then deploy.
aws secretsmanager put-secret-value --secret-id clearcare/auth/session-secret \
    --secret-string "$(openssl rand -base64 33)"
aws secretsmanager put-secret-value --secret-id clearcare/auth/cognito-client-secret \
    --secret-string "<client_secret from the pool>"
# One value, read by the site and the API: it is how the API knows a saved search is the site's own
# (ADR-0025).
aws secretsmanager put-secret-value --secret-id clearcare/site/token \
    --secret-string "$(openssl rand -base64 33)"
```

`accounts_enabled` is the switch, and it is separate for a reason: an ECS task cannot start with a secret that has no value, so the three are injected only once they have been set. The web task's execution role can read nothing else.

That switch is already on in the live account, so a plain `terraform apply` is no longer a safe first step: it registers task definitions carrying `SITE_TOKEN` before the secret has a value, and the new tasks cannot start. Bring the secret up on its own first:

```sh
terraform apply -target=aws_secretsmanager_secret.site_token
aws secretsmanager put-secret-value --secret-id clearcare/site/token \
    --secret-string "$(openssl rand -base64 33)"
terraform apply
```

Then run the deploy workflow, which replaces the web task definition and rolls the service. The controls appear once the new task is healthy.

### Switching user alerts on

Set the pipeline's alert settings in `infra/aws/live/terraform.tfvars`.

| Variable | Production value |
| --- | --- |
| `cognito_user_pool_id` | The pool ID from the step above |
| `ses_domain` | `clearcare.ie`, the domain already verified for Cognito mail |
| `alerts_from` | A From line on that domain, such as `ClearCare <alerts@clearcare.ie>` |
| `alerts_enabled` | `false` by default |

An empty pool ID, domain or From line keeps alerts off. When the dispatcher is ready, set `alerts_enabled = true` and run `terraform apply` from `infra/aws/live`. This grants the pipeline task role permission to look up recipients in Cognito and send through SES. Run the AWS deploy workflow for the running commit so the schedule uses the new revision.

## Database passwords and roles

Terraform creates one secret per login role but leaves the values out, so no password is in the state. Set each one once, as plain text, with a long random value:

```sh
for role in api pipeline migrator; do
  aws secretsmanager put-secret-value --secret-id "clearcare/database/$role" \
      --secret-string "$(openssl rand -hex 32)"
done
```

RDS keeps the administrator's password in a secret of its own (`terraform output database_secret_arns`).

Create the roles once, after the passwords are set and before the restore:

```sh
infra/aws/bin/create-roles
```

It adapts `infra/postgres/roles.sql` for RDS, where the administrator is not a superuser, and runs it with the restore task's psql as the administrator. The SQL holds the passwords, so it goes through the dumps bucket and is deleted, with all its versions, when the script ends. A `CREATE ROLE` that fails leaves its statement, password included, in the database's PostgreSQL log; set that password again before retrying.

A task reads its secret when it starts. After changing a password, change it in the database too, then start new tasks: run the deploy workflow again for the running commit.

The pipeline also reads an Anthropic API key from `clearcare/anthropic`, whose value Terraform leaves out too. Paste the key at the prompt, which keeps it out of the shell history:

```sh
read -rs key
aws secretsmanager put-secret-value --secret-id clearcare/anthropic --secret-string "$key"
```

A pipeline task does not start while this secret has no value, so set it before `pipeline_enabled`. The apply that adds the secret registers a pipeline revision that reads it, but the schedules keep the one recorded in `/clearcare/release/pipeline`: run the deploy workflow for the running commit afterwards, so they start the new one.

The pipeline's Google key for geocoding is in `clearcare/google/geocoding-key` ([ADR-0027](../../docs/adr/0027-google-coordinates-refreshed-every-23-days-and-deleted-at-30.md)). Since a pipeline task does not start while a secret it reads has no value, create the secret alone, set its value, then apply the rest and run the deploy workflow for the running commit:

```sh
cd infra/aws/live
terraform apply -target=aws_secretsmanager_secret.google_geocoding
read -rs key
aws secretsmanager put-secret-value --secret-id clearcare/google/geocoding-key --secret-string "$key"
terraform apply
```

The key is limited to the Geocoding API. Fargate has no fixed egress IP, so it has no IP restriction; a quota and a billing alert are set in Google Cloud instead.

The pipeline's Google key for Places is in `clearcare/google/places-key` ([ADR-0030](../../docs/adr/0030-centre-image-source.md)). It is a second key, limited to the Places API (New), so that a quota on one API cannot stop the other. Create it the same way, targeting `aws_secretsmanager_secret.google_places`; a pipeline task does not start until it has a value.

Before the deploy that brings V16, install PostGIS once in `clearcare` as the RDS administrator, through the restore task:

```sh
aws ecs run-task --cluster clearcare --task-definition clearcare-restore \
    --launch-type FARGATE --platform-version 1.4.0 \
    --network-configuration "$(aws ssm get-parameter --name /clearcare/network/restore --query Parameter.Value --output text)" \
    --overrides '{"containerOverrides": [{"name": "download", "command": ["true"]},
      {"name": "pg_restore", "command": ["psql", "-v", "ON_ERROR_STOP=1", "-d", "clearcare", "-c", "CREATE EXTENSION postgis"]}]}'
aws logs tail /clearcare/restore --since 15m
```

Once the task has stopped, its log ends with `CREATE EXTENSION`. RDS PostgreSQL 18.6 offers PostGIS 3.6.3. Without the extension, the migration stops at V16 and the deploy fails ([ADR-0026](../../docs/adr/0026-centre-locations-as-postgis-points.md)).

## Plan and apply

```sh
cd infra/aws/live
terraform plan
terraform apply
```

The state is locked in the bucket while a command runs. An apply that changes a task definition registers a new revision; run the deploy workflow for the running commit to put it into service.

## Hostnames

`site_hostname` and `api_hostname` in `terraform.tfvars` name the site and the API. `redirect_hostnames` maps each hostname that only redirects, such as a `www.` name, to `site` or `api`; a request there gets a 301 to the same path and query on that hostname. One certificate covers them all.

Each hostname has a CNAME record in Cloudflare, DNS only, to `terraform output -raw load_balancer_dns_name`. Cloudflare flattens the one at the zone apex.

Changing a hostname replaces the certificate. To change them from `infra/aws/live`:

1. Set the new names in `terraform.tfvars`, with the old ones in `redirect_hostnames` if links to them should keep working. Apply the certificate and the listener alone: `terraform apply -target=aws_lb_listener.https`. It requests the new certificate and waits up to two hours for ACM to issue it, while the listener keeps the old one. Targeting the certificate alone would also delete the old one, which ACM refuses while the listener uses it.
2. While it waits, add the new certificate's validation records in Cloudflare as CNAMEs, DNS only, and keep them for renewals. Names that the old certificate had already have theirs. `terraform output certificate_validation_records` lists them only after the apply, so ask ACM:

   ```sh
   arn=$(aws acm list-certificates --certificate-statuses PENDING_VALIDATION \
       --query 'CertificateSummaryList[0].CertificateArn' --output text)
   aws acm describe-certificate --certificate-arn "$arn" \
       --query 'Certificate.DomainValidationOptions[].ResourceRecord' --output table
   ```

3. Add the CNAME records for the new hostnames.
4. Apply everything: `terraform apply`. The listener rules move to the new hostnames.
5. Run the AWS deploy workflow for the running commit, so the site's tasks get the new `API_URL`.
6. Set `API_URL` for the Vercel previews to the new API hostname, then redeploy the preview of `main`: a changed variable reaches only new deployments.

## Place suggestions

The search page's place suggestions use Google's Maps JavaScript and Places APIs, with a browser key limited in Google Cloud to the site's hostname. Set it as `google_maps_browser_key` in `terraform.tfvars`, apply, and run the AWS deploy workflow for the running commit so that new tasks get it. Without the key, the place box is a plain text box ([web/clearcare/README.md](../../web/clearcare/README.md)).

The Vercel previews need `GOOGLE_MAPS_BROWSER_KEY` set to the same key in the Vercel project's settings, and their address added to the key's referrers.

## Deploy

Every push to `main` deploys itself once deploys are enabled. After the Checks workflow passes, AWS build pushes the four images, tagged `sha-<commit>`, and calls AWS deploy for the commit the checks ran on. If `main` has moved on by then, the deploy skips that commit, because the newer commit's own build deploys it. The VM deploy is a workflow of its own, so the AWS build no longer depends on it. AWS deploy runs `infra/aws/bin/deploy`:

1. Stops, without changing anything, if an image is missing or a pipeline task is running.
2. Registers a migrate revision with the new image, runs it and waits for exit code 0.
3. Moves the API, then the site, to revisions with the new images. It waits until each is stable and fails if ECS rolled it back.
4. Checks both hostnames through the load balancer: the API must return centres for Dublin, the site's search page must list the first of them, and `/actuator` must not be public. On a failure it prints the revisions that ran before, for the rollback.
5. Registers a pipeline revision, moves the pipeline schedule to it and records it with its image (`infra/aws/bin/release-pipeline`). If one of those writes fails, or the deploy is cancelled, it puts the earlier release back; if it cannot, it prints the command that does.

A failed step stops the deploy there. To deploy an earlier commit again, run AWS deploy by hand with its full hash. ECR keeps the images of the last 30 pushes; an older commit has to be built again first, by re-running its Checks run.

A migration is not undone by a rollback. Write migrations that the running API can live with.

## Roll back

Run the AWS rollback workflow with the service and the revision to go back to. `aws ecs list-task-definitions --family-prefix clearcare-api --sort DESC` lists the revisions, and the ECS console shows each one's image. The workflow records that revision's image, so the next apply keeps it. A revision older than the last 30 pushes cannot start, because ECR has expired its image; deploy that commit again instead (Deploy, above).

## Read the logs

Each task family logs to `/clearcare/<family>`: `web` and `api` for two weeks, `pipeline`, `migrate` and `restore` for a month.

```sh
aws logs tail /clearcare/api --follow
aws logs tail /clearcare/pipeline --since 1d
```

The ECS console shows the same logs under each task.

## Run a one-off task

These workflows run tasks with their own AWS role:

- AWS run pipeline runs the scheduler once, as the schedule does, and waits for it. It runs only while the pipeline is enabled.
- AWS migrate runs Flyway's `migrate`, `info` or `validate`. It runs only while deploys are enabled.

Both share one queue with the deploys, so one of these workflows never runs during a deploy, and a deploy does not start while a pipeline task runs. A scheduled run and a migration cannot overlap either: they take the same run lock (ADR-0022). Cancelling the workflow stops the task.

With credentials, `infra/aws/bin/run-task` does the same from a terminal:

```sh
infra/aws/bin/run-task migrate info
infra/aws/bin/run-task --timeout 300 pipeline
```

It prints the end of each container's log and exits 0 only if every container exited with 0. Stopping it with Ctrl-C stops the task.

## Pipeline state

A pipeline task starts with an empty `/tmp`. Its command first copies the checkpoint `state/pipeline.json` and every object under `raw/` from the raw bucket, and checks each raw file against the hash in its key. The checkpoint holds the schedule state and the text of the three manifests. The scheduler writes it before each download, so a new task cannot bring a crawl forward (ADR-0014), and again once the download's new files are uploaded. If the checkpoint is missing or not valid, a raw file does not match, or the upload or a checkpoint write fails, the task exits 1 and the stopped-task alarm fires. A stage that fails exits 1 too, with the first failure in the alarm's log line; a stage with work the next run retries exits 3, which records the run as `incomplete` and leaves the task green, so the alarm keeps meaning something (ADR-0022).

Each run downloads the whole of `raw/` one object at a time, about 4,600 files and 1.2 GB on 30 October 2026, into the task's default 20 GiB of storage, so the time before the first stage grows with the corpus.

Since 11 December 2026 HIQA answers every report PDF with a browser verification page, so a person adds the new reports. Each look ends by logging `no copy of <link>` for every report it lacks, but only for the homes whose page it read ([Read the logs](#read-the-logs)). Open each link in a browser and save the PDF, in a folder that holds nothing else, under the last part of the link as the browser shows it, with `'` for `%27`. Check that each file opens and is the report its name says, because a stored report is not downloaded again. Then run `aws s3 cp <folder> "s3://clearcare-raw-$ACCOUNT_ID/by-hand/" --recursive`. The next look reads those homes first, takes in each file whose name is on its home's page, and logs `taken in` for it. Leave the files in `by-hand/`: they are the record of which reports came by hand.

A run takes a session-level advisory lock before it restores anything, and records itself in `clearcare.pipeline_run`, so two runs cannot interleave: a manual run pipeline started while a scheduled one is going logs that the lock is held, does nothing, and exits 0. The migrate task takes the same lock, so a migration waits for a run rather than running beside it, and `bin/deploy` waits for a running pipeline task instead of failing. What the last runs did is a query, not a search through logs:

```sh
psql -c "SELECT id, started_at, finished_at, outcome, exit_code, detail \
         FROM clearcare.pipeline_run ORDER BY id DESC LIMIT 5"
```

A row that is still `running` with no `finished_at` is a task that was killed before it could record its end.

To turn the pipeline on, with `pipeline_enabled = false` until the last step:

1. Run AWS deploy for the commit to release.
2. Apply from `infra/aws/live`. This registers a pipeline revision with `--bucket-state` and the bucket settings, but the schedule still runs the released one.
3. Run AWS deploy for the same commit again, which releases a revision with the new settings. Check that its command ends in `--bucket-state`:

   ```sh
   aws ecs describe-task-definition \
       --task-definition "$(aws ssm get-parameter --name /clearcare/release/pipeline --query Parameter.Value --output text)" \
       --query 'taskDefinition.containerDefinitions[?name==`pipeline`].command'
   ```

4. If Terraform has created the secrets `clearcare/anthropic`, `clearcare/google/geocoding-key` and `clearcare/google/places-key`, set their values; a pipeline task does not start without them.
5. Seed the state from the VM, below.
6. Set `pipeline_enabled = true` and apply.

A task cannot delete, and writes a checkpoint only after a successful upload, so the seed is the only way a checkpoint can name a raw file the bucket lacks. Check the copy before the checkpoint goes up:

1. Stop the pipeline on the VM with `docker compose stop pipeline` (`infra/deploy/README.md`), so that its data directory stops changing. Any push to `main` redeploys the VM (`vm-deploy.yml`) and restarts its pipeline, so seed straight after stopping it, with no merge in between.
2. Copy the VM's `/opt/clearcare/data` to a new folder on your machine. Upload its raw files, leaving out unfinished `.tmp-` files, then run the same sync with `--dryrun`; it must print nothing. The OCI bucket's `share/` is not copied.

   ```sh
   SEED=/path/to/the/copy
   aws s3 sync --exclude '*/.tmp-*' "$SEED/raw/" "s3://clearcare-raw-$ACCOUNT_ID/raw/"
   aws s3 sync --dryrun --exclude '*/.tmp-*' "$SEED/raw/" "s3://clearcare-raw-$ACCOUNT_ID/raw/"
   ```

3. Build the checkpoint into a file, and upload it only if that succeeded:

   ```sh
   jq -n --slurpfile schedule "$SEED/schedule-state.json" \
       --rawfile register "$SEED/manifests/register-snapshots.jsonl" \
       --rawfile reports "$SEED/manifests/inspection-reports.jsonl" \
       --rawfile prices "$SEED/manifests/price-lists.jsonl" \
       '{version: 1, schedule: $schedule[0], manifests: {
         "register-snapshots.jsonl": $register,
         "inspection-reports.jsonl": $reports,
         "price-lists.jsonl": $prices}}' > "$SEED/pipeline.json" &&
     aws s3 cp "$SEED/pipeline.json" "s3://clearcare-raw-$ACCOUNT_ID/state/pipeline.json"
   ```

## Dumps and restore

The restore task loads a dump in `pg_dump`'s custom format into an empty `clearcare` database, in one transaction, as the RDS administrator. The roles must exist first (Database passwords and roles). Make the dump with `pg_dump -Fc --exclude-extension=postgis --exclude-table-data=clearcare.centre_location`. The dump leaves out Google's coordinates, which may be kept for 30 days only, so after a restore the next run geocodes every centre again. `pg_restore` sets its role to `clearcare_owner`, which cannot create PostGIS, so install it in the new database first, as in Database passwords and roles. Upload the dump, then run the restore:

```sh
aws s3 cp clearcare.dump "s3://clearcare-dumps-$ACCOUNT_ID/restore/clearcare.dump"
infra/aws/bin/run-task --timeout 60 --container download --set DUMP_KEY=restore/clearcare.dump restore
```

If it fails, nothing is restored, and the log names the statement that failed. Dumps stay in the bucket until someone deletes them. There is no scheduled dump yet. RDS keeps seven days of point-in-time recovery, which restores into a new instance:

```sh
group=$(aws rds describe-db-instances --db-instance-identifier clearcare \
  --query 'DBInstances[0].VpcSecurityGroups[0].VpcSecurityGroupId' --output text)
aws rds restore-db-instance-to-point-in-time --source-db-instance-identifier clearcare \
  --target-db-instance-identifier clearcare-restored --use-latest-restorable-time \
  --db-instance-class db.t4g.micro --db-subnet-group-name clearcare \
  --vpc-security-group-ids "$group" --no-publicly-accessible
```

`--restore-time` instead of `--use-latest-restorable-time` picks an earlier moment. The new instance keeps the administrator's password, so the restore task can look inside it: start it with `aws ecs run-task` overrides that set the `download` container's command to `true`, and `pg_restore`'s to `psql` with `PGHOST` set to the new instance's address (`bin/run-task` overrides only one container). The network configuration is in the SSM parameter `/clearcare/network/restore`. Delete the instance afterwards with `aws rds delete-db-instance --db-instance-identifier clearcare-restored --skip-final-snapshot --delete-automated-backups`.

Tried on 29 October 2026: the new instance answered 12 minutes after the request, held the database as it was three minutes before the request, and every table had the same row count as the live one. Moving the services onto a restored instance has not been tried.

## Alarms

Alarms go by email to `alert_emails`:

- The load balancer, or one of the services, answered 5xx five times in five minutes.
- A service has had no healthy task for three minutes.
- The database has less than 5 GiB free, or its CPU has been above 80% for 15 minutes.
- A pipeline, migrate or restore task stopped with a non-zero exit code, or failed to start.
- A schedule could not start its task.

The budget emails `budget_emails` when the month's usage reaches $40 and $80, and when its forecast passes $80. They report usage. Credits are left out. A second budget emails them when a month's bill after credits passes $1, which usually means the credits are used up; the credit balance in Billing confirms it.

## Team access

The account was created with AWS's project sign-up, so people get into the console by invitation, not through IAM users: in [AWS Settings](https://settings.aws.com), open the project and invite the teammate's email address. IAM users in this account can only be used for programmatic access. The Terraform state bucket and the secrets' values stay with the operator; changes go through the workflows.

### Scheduled amenities

`amenities_enabled` defaults to false. The pipeline image includes the shared
amenities extractor and its prompt; the existing Anthropic secret is supplied to
the task. Before enabling, verify the secret and database access, confirm the
CCARE-204 production repair and obtain rollout authorization. Then set
`amenities_enabled = true`, apply through the normal infrastructure workflow and
deploy the pipeline revision so the schedule uses that configuration.

The stage archives successful files under `amenities/scheduled/amenities-v2/`
in the raw bucket before loading them. Existing task-role access covers these
objects; no bucket deletion or broader permission is required. See
[amenities operations](../../docs/amenities.md#scheduled-extraction) for limits,
exit codes and recovery. Verify the scheduled run ledger, archive objects and
matching amenities API source/evidence after rollout.
