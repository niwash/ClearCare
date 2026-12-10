<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/logo-dark.png">
    <img src=".github/readme/logo-light.png" alt="ClearCare: nursing home inspections, made clear" width="440">
  </picture>
</p>

<p align="center">
  <a href="https://clearcare.ie"><img src=".github/readme/badge-live.svg" alt="Live site: clearcare.ie"></a>
  <a href="https://github.com/niwash/ClearCare/actions/workflows/checks.yml"><img src="https://github.com/niwash/ClearCare/actions/workflows/checks.yml/badge.svg" alt="Checks"></a>
  <a href="LICENSE"><img src=".github/readme/badge-licence.svg" alt="Licence: Apache 2.0"></a>
</p>

ClearCare collects every HIQA inspection report on Ireland's nursing homes and shows each home's record in one place: the judgement on each regulation, the inspector's own words, and what the home promised to fix. A thematic inspection shows its overall judgement, and a report ClearCare has not read yet is listed with a link to the original.

<p align="center">
  <a href="https://youtu.be/cJ_hi0J_wJ4"><img src=".github/readme/video.jpg" alt="ClearCare walkthrough video" width="640"></a>
  <br>
  <a href="https://youtu.be/cJ_hi0J_wJ4">▶ Watch the walkthrough (6 min)</a>
</p>

## What you can do

<table>
  <tr>
    <td width="33%"><img src=".github/readme/search.jpg" alt="Search results for Co. Dublin on a list and a map"></td>
    <td width="33%"><img src=".github/readme/history.jpg" alt="A home's inspection history, regulation by regulation"></td>
    <td width="33%"><img src=".github/readme/compare.jpg" alt="Three homes compared side by side"></td>
  </tr>
  <tr>
    <td align="center">Search on a list or a map</td>
    <td align="center">Each inspection, regulation by regulation where the report has been read</td>
    <td align="center">Compare up to five homes</td>
  </tr>
</table>

Save homes, get an email when a new report is out, and get an **estimate** of your weekly Fair Deal contribution. It is an estimate only: the HSE sets the actual amount.

## How it works

```mermaid
flowchart LR
  hiqa["HIQA<br>register and reports"] --> pipeline["Pipeline<br>Python, daily"]
  hse["HSE<br>Fair Deal prices"] --> pipeline
  google["Google Maps<br>locations and place IDs"] --> pipeline
  pipeline --> db[("PostgreSQL<br>PostGIS")]
  db --> api["API<br>Spring Boot"]
  api --> site["clearcare.ie<br>Next.js"]
```

![Next.js](.github/readme/badge-nextjs.svg)
![React](.github/readme/badge-react.svg)
![TypeScript](.github/readme/badge-typescript.svg)
![Tailwind CSS](.github/readme/badge-tailwind.svg)
![Spring Boot](.github/readme/badge-spring-boot.svg)
![Python](.github/readme/badge-python.svg)
![PostgreSQL](.github/readme/badge-postgresql.svg)
![Terraform](.github/readme/badge-terraform.svg)
![Docker](.github/readme/badge-docker.svg)

It all runs on AWS, defined in Terraform.

## Learn more

- [Documentation index](docs/README.md): runbooks and design notes
- [Setup and contributing](CONTRIBUTING.md): run it locally, the checks, the conventions
- [Running the site](web/clearcare/README.md): with the API running, set `API_URL=http://127.0.0.1:8080` in `web/clearcare/.env.local`, then run `npm ci` and `npm run dev` from `web/clearcare`
- [Architecture decisions](docs/adr/): why each technical choice was made
- [Research](Research/): user personas, the HIQA report audit, the legal review and two data studies
- [User evaluation](Evaluation/User/): three phases of user evaluation, what changed after each, and the accessibility report
- [Project records](docs/README.md#project-records): meeting minutes, retrospectives and weekly presentations

## Team

Likun (Jake) Fang, Twila Habab, Aswin Remesh, Niwash Acharya and Waseel Chopra, master's students at Technological University Dublin.

## Licence

The source code is licensed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for the attribution and for the material the licence does not cover: HIQA reports, HSE and other public sector documents, map data, Google Maps content, and the ClearCare name and logo.

Contributions are accepted under the same licence. See [CONTRIBUTING.md](CONTRIBUTING.md).

<sub>ClearCare is independent and isn't affiliated with or endorsed by HIQA or the HSE. It does not rate or recommend homes. Check the original report before relying on a judgement.</sub>
