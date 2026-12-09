# Legality of ClearCare's Use of LLMs with HIQA Reports

Purpose: This document reviews the legal and compliance considerations arising from ClearCare’s use of external large language model (LLM) APIs to process publicly available HIQA nursing-home inspection reports. It reflects the current implementation described by the project team and is intended to guide further technical and legal review.

## 1. HIQA's Reuse Policy

HIQA’s current website disclaimer states that information on its website is copyrighted by HIQA but may be reused free of charge in any format, subject to the latest Public Sector Information (PSI) licence. The disclaimer also contains a general “all rights reserved” copyright statement. Reuse is therefore subject to the linked licence and does not amount to unrestricted permission for every possible use.

The standard Irish PSI licence set out in Circular 12/2016 is aligned with the Creative Commons Attribution 4.0 International (CC BY 4.0) standard. It permits commercial and non-commercial reuse, including copying, adapting and distributing information, subject to its conditions. S.I. No. 376/2021 transposed the EU Open Data and Re-use of Public Sector Information Directive into Irish law; it does not remove copyright, third-party-rights or data-protection restrictions.

- Acknowledge the source and provide a link to the licence where possible.
- Reproduce information accurately and clearly indicate where content has been modified or adapted.
- Do not imply that HIQA endorses ClearCare or its outputs.
- The standard licence does not grant rights over personal information that is not sufficiently anonymised or aggregated, third-party intellectual property, or HIQA logos and official symbols.

Suggested website attribution, to be used once the licence linked by HIQA is confirmed: “Contains Irish Public Sector Information from HIQA, licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0) licence. ClearCare has reformatted or summarised selected information. No endorsement by HIQA is implied.”

Verification point: HIQA’s disclaimer links to psi.gov.ie. The project review reported that this link did not respond when checked. The standard PSI licence is documented in Circular 12/2016, but the exact licence currently linked by HIQA should be confirmed before stating that CC BY 4.0 definitively governs every HIQA report used by ClearCare.

## 2. Copyright and Text/Data Mining

### 2.1 Section 53A — non-commercial research

Section 53A of the Copyright and Related Rights Act 2000 provides an exception for making copies of works where a person has lawful access and makes the copies to carry out computational analysis solely for non-commercial research, with sufficient acknowledgement. The exception is purpose-limited: section 53A(3) restricts transferring a research copy to another person unless the copyright owner authorises the transfer, and restricts using the copy for another purpose.

Additional subsections inserted by S.I. No. 567/2021 require research copies to be stored securely and access to be limited to people who have lawful access. The provisions also set out further safeguards and conditions. These requirements are relevant to ClearCare’s current academic research phase.

### 2.2 Section 53B — text and data mining for commercial purposes

Section 53B provides a text and data mining exception for a person who has lawful access but does not fall within the non-commercial research exception, provided the rightholder has not expressly reserved the relevant TDM rights in an appropriate manner. For content made publicly available online, the reservation must be machine-readable, including through metadata or website/service terms and conditions. Reproductions and extractions may be retained only for as long as necessary for TDM.

Section 53B was inserted by S.I. No. 567/2021. The wording was amended on 9 September 2026 by S.I. No. 469/2026, including the substitution of references to “rightholder” for “author” in the relevant provisions. The current revised text should be used rather than the original 2021 wording.

### 2.3 HIQA machine-readable TDM reservation check

The team review reported the following findings from its technical check of HIQA’s website:

- hiqa.ie/robots.txt appeared to be the standard Drupal robots.txt file, with no rules specifically identified for GPTBot or ClaudeBot.
- No /.well-known/tdmrep.json file was identified.
- The check did not identify a block for /system/files/inspectionreports/.
- HIQA’s website disclaimer contains a general “all rights reserved” notice, rather than an identified machine-readable TDM reservation.

These findings were supplied in the team’s review comments. The date and saved evidence for the original technical check were not included in those comments, and the live robots.txt, tdmrep.json and PSI link could not be independently retrieved during this document update. The team should record the exact check date, save the checked files or screenshots, and repeat the check periodically. The absence of a robots.txt rule or a tdmrep.json file alone does not prove that no machine-readable reservation exists elsewhere in website metadata or terms.

## 3. Intellectual Property Considerations

Intellectual property (IP) is broader than copyright alone. ClearCare should identify the rights that may apply to the HIQA source reports, any third-party material within those reports, the extracted information and database, the team’s software and documentation, and the outputs generated with external LLMs. Permission to reuse a source does not automatically transfer ownership of that source or settle ownership of new project materials.

### 3.1 HIQA reports, extracted information and database rights

HIQA’s reuse statement and the applicable PSI licence govern permitted reuse of HIQA material; they do not transfer ownership of HIQA’s copyright. The licence may also exclude or leave unaffected third-party rights, personal data and official logos or symbols. ClearCare should therefore retain source attribution, identify material that has been adapted, avoid reproducing more report text than necessary, and check whether any report contains third-party material that is not covered by HIQA’s reuse permission.

Individual facts extracted from reports are not the same as ownership of the original report text. However, the way information is selected, arranged or presented may raise separate copyright or database-right questions. Part XIII of the Copyright and Related Rights Act 2000 provides for database rights where the statutory requirements are met, including substantial investment in obtaining, verifying or presenting database contents. The Act identifies the person taking the initiative and assuming the investment risk as the maker, subject to specific rules such as those for employment and joint collaboration. Whether ClearCare’s dataset meets the requirements, and who qualifies as its maker, needs a fact-specific assessment.

### 3.2 ClearCare code, prompts and project materials

The project includes software, scripts, prompts, documentation, research notes, interface material and other work created by individual team members. Under section 23 of the Copyright and Related Rights Act 2000, the author is generally the first copyright owner, subject to exceptions including work created by an employee in the course of employment and any applicable agreement. Joint authorship, university rules, project agreements, contributions from external collaborators and any pre-existing code or open-source components may also affect the position. The team should not assume that all project IP automatically belongs to one student, the whole group, TU Dublin or ClearCare.

Recommended action: record who created or contributed to each material component; identify pre-existing and third-party code or assets; check the university’s applicable student IP policy and any project or collaboration agreement; and agree in writing how the team may use, modify, publish and maintain the code and documentation. Preserve applicable open-source licence notices and comply with their conditions.

### 3.3 LLM inputs and generated outputs

The team should review the current contractual terms for both OpenAI and Anthropic, including provisions on customer inputs, generated outputs, permitted use, intellectual-property claims, indemnities and any restrictions that apply to the relevant API service. Do not assume that an API provider’s terms give ClearCare exclusive ownership of every output or that an output is automatically protected by copyright. The legal position can depend on the degree of human creative contribution, the content generated and whether the output reproduces or closely resembles protected third-party material.

The project’s implementation is located in `pipeline/src/clearcare_pipeline/amenities/manual.py`, and its architecture is documented in `docs/adr/0021-amenities-read-from-reports.md`. ADR 0021 records Anthropic Claude Haiku 5.5 as the default model and OpenAI GPT-4o-mini as an alternative selected with `--provider openai`. The model used is stored with each extraction result. This description follows the implementation configuration recorded in ADR 0021. Retain the underlying report reference and treat extracted fields as source-linked information rather than as an independently owned replacement for the report. Human review, source traceability and careful wording reduce the risk of presenting model-generated content as an official HIQA statement.

### 3.4 IP checks before publication or wider deployment

- Confirm the precise PSI licence and any third-party rights applying to each source category used.
- Document ownership and permitted use of team-created code, prompts, documentation, datasets and other project materials.
- Check OpenAI and Anthropic’s current API terms for inputs, outputs, ownership, licences, restrictions and IP-related liability; retain dated copies of the applicable terms.
- Check third-party and open-source components and preserve required notices and licence compliance.
- Avoid claiming exclusive copyright in raw facts or AI-generated material without a legal basis; retain human-authorship and review records where relevant.

Verification point: this section identifies the IP issues relevant to ClearCare but does not determine ownership of the project repository, dataset or AI outputs. That requires review of the actual contributions, agreements, university policy, provider terms and source licences.

## 4. Application to ClearCare

### 4.1 Amenity extraction — Anthropic Claude Haiku

The implementation is located at `pipeline/src/clearcare_pipeline/amenities/manual.py`; its design and operating assumptions are documented in `docs/adr/0021-amenities-read-from-reports.md`. ADR 0021 identifies Anthropic Claude Haiku 5.5 as the default model. OpenAI GPT-4o-mini is available as an alternative only when `--provider openai` is selected. The extractor reads HIQA report text and produces structured amenity data, recording the model used with each extraction result.

The [amenities v2 schema](../pipeline/tests/fixtures/amenities-v2.schema.json) groups results under `care_types`, `room_types`, `activities`, and `facilities`. Each selected item includes its supporting quote and page range.

This pipeline is primarily intended to identify facts recorded in the inspection report. ClearCare should preserve the source meaning, retain the report URL and inspection date, and display the supporting quotation/page reference. It should not infer that an amenity is absent merely because a report does not mention it.

## 5. EU Artificial Intelligence Act

Regulation (EU) 2024/1689 (the AI Act) has been amended by Regulation (EU) 2026/1744 (the Digital Omnibus on AI). The updated rules should be considered against ClearCare’s actual intended purpose and the outputs that are published to users.

### 5.1 Article 50 — transparency for AI-generated text

Article 50 generally applies from 2 August 2026. Regulation (EU) 2026/1744 adds a specific transition in Article 111(4): providers of AI systems, including general-purpose AI systems, that generate synthetic audio, image, video or text content and were placed on the market before 2 August 2026 must take the necessary steps to comply with Article 50(2) by 2 December 2026. That date has now passed (4 December 2026). This is a provider-side transition for the marking obligations in Article 50(2); it is not a general extension of every Article 50 obligation and does not, by itself, determine ClearCare’s separate deployer duties. Under Article 50(4), a deployer of an AI system that generates or manipulates text which is published with the purpose of informing the public on matters of public interest must disclose that the text has been artificially generated or manipulated. The exception applies where the content has undergone human review or editorial control and a natural or legal person holds editorial responsibility for the publication. ClearCare should document which Article 50 provisions apply to its own system and outputs, and should not assume that the provider transition removes its Article 50(4) assessment.

The quality of nursing-home care and inspection findings may be matters of public interest. ClearCare should therefore assess each type of public-facing LLM output, rather than assuming every structured extraction is automatically in or out of scope. Simple factual extraction and structured labels may raise a different question from AI-generated narrative summaries or explanations. Any narrative or interpretive text published to users should be assessed separately from factual structured extraction.

- Clearly identify LLM-derived information as AI-extracted or AI-assisted, and link it to the original HIQA report and page.
- Where ClearCare relies on the human-review/editorial-control exception, ensure an actual review process exists and identify who accepts editorial responsibility. A label alone is not a substitute for the legal test.
- Keep a record of which fields are AI-derived, which are human-reviewed, who reviewed them and when.

The European Commission published guidelines on Article 50 transparency obligations on 20 July 2026. These should be used when finalising the website labelling approach.

### 5.2 Article 4 — AI literacy

As amended by Regulation (EU) 2026/1744, Article 4 requires providers and deployers to take measures to support the AI literacy of staff and other people dealing with the operation and use of AI systems on their behalf. Measures should reflect people’s knowledge, experience, training and the context in which the system is used. The provision does not require a guaranteed level of AI literacy for each individual.

A proportionate ClearCare measure would be a short internal guide or briefing covering what each LLM pipeline does, its limitations, how to check source evidence, how to identify unsupported outputs, and how to escalate possible errors. Keep a record of the guidance or training provided.

### 5.3 Initial high-risk classification check

Annex III, point 5(a), covers AI systems intended to be used by public authorities or on their behalf to evaluate natural persons’ eligibility for essential public assistance benefits and services, including healthcare, or to grant, reduce, revoke or reclaim those benefits and services. Based on the project’s described purpose, ClearCare informs families about nursing-home information and does not determine eligibility for public assistance or make decisions on behalf of a public authority. On that limited basis, the current intended use does not appear to fall within Annex III, point 5(a).

This is only an initial scope assessment, not a complete AI Act classification. ClearCare should reassess if it begins making or recommending eligibility decisions, is used on behalf of an authority, or changes its intended purpose. Regulation (EU) 2026/1744 moves the application date for the Annex III high-risk requirements to 2 December 2027 (and the Annex I high-risk requirements to 2 August 2028); this timing does not remove the need to assess the system’s classification.

### 5.4 General-purpose AI provider duties

Article 53 sets obligations for providers of general-purpose AI models, including model documentation and a policy to comply with EU copyright law. Those obligations ordinarily fall on the model providers, such as OpenAI and Anthropic, rather than on ClearCare when it simply integrates their APIs as a downstream system/deployer. ClearCare still has its own deployer obligations, including relevant transparency and AI-literacy measures.

## 6. GDPR and Personal Data

HIQA inspection reports may contain personal data even where residents are not named. They identify providers and persons in charge in professional roles, and may describe resident-related incidents or health information using details such as a unit, room number, MUST score or injury. If those details can be linked to an identifiable person, directly or indirectly, they remain personal data. Pseudonymisation is not the same as anonymisation.

Information concerning an identifiable person’s health is special-category data under Article 9 GDPR. The team should assess the content of each report and the realistic possibility of identification in context before concluding that resident information is anonymous or outside the GDPR.

### 6.1 Article 14 — information about people whose data comes from reports

Where ClearCare obtains personal data about an identifiable person from a HIQA report rather than directly from that person, Article 14 GDPR applies unless a specific exemption is available. This may include professional information identifying a provider or person in charge, as well as information relating to a resident where the person is identifiable directly or indirectly. The fact that a report is publicly accessible does not, by itself, remove the Article 14 duty.

ClearCare’s working approach should be to publish a complete, accessible privacy notice describing this processing and to provide the Article 14 information directly to identifiable providers and persons in charge named in reports where their contact details are reasonably available. Article 14(3) generally requires the information no later than one month after obtaining the personal data, subject to the specific circumstances in that paragraph; it must also be provided at the first communication with the person or before the first disclosure to another recipient, where those events occur earlier. The notice should cover the controller’s identity and contact details, purposes and lawful basis, categories and source of the data, recipients (including relevant LLM providers), retention, rights and any applicable international transfers. The privacy notice should identify HIQA inspection reports as the source and explain the relevant processing in clear terms.

ClearCare should not rely on Article 14(5) merely because the reports are public or because contacting individuals is inconvenient. If direct notice to a particular person is not reasonably practicable, the project’s data-protection lead should document an individualised assessment of the precise exemption relied on, the facts supporting it, the safeguards used and why those safeguards protect the person’s rights and freedoms. Article 14(5)(b) applies only where providing the information proves impossible or would involve disproportionate effort; where that paragraph is relied on, appropriate measures must be taken to protect individuals’ rights and freedoms, including making the information publicly available where applicable. Article 14(5)(c) is a separate exemption where obtaining or disclosure is expressly laid down by Union or Member State law. The project should retain the assessment and evidence. This is the recommended notice approach; it is not a conclusion that an exemption has already been established.

### 6.2 Lawful basis and special-category data

Article 6(1)(f) GDPR (legitimate interests) may be a candidate lawful basis for some processing, such as processing professional information about providers or persons in charge. If relied upon, ClearCare must document the legitimate interest, why the processing is necessary, and a balancing test considering the individuals’ rights and reasonable expectations.

Article 6(1)(f) does not, by itself, authorise processing special-category health data. If the workflow processes health data relating to an identifiable person, the controller must also identify and document a valid condition under Article 9(2), in addition to an Article 6 lawful basis. The project should not assume that the research context or public availability of the report automatically supplies that condition for ongoing product operation.

### 6.3 Data minimisation and purpose limitation

- Amenity extraction: the extractor currently sends the whole report text, and this is deliberate. Amenity details appear not only in the “About the designated centre” section but also in the inspectors’ observations and under Regulation 9 (Residents’ rights), so sending that section alone would likely miss information and make the extracted amenities less accurate (see `MAX_CHARS` in the [shared extractor](../pipeline/src/clearcare_pipeline/amenities/extractor.py)). The whole report is therefore treated as necessary for the purpose, weighed against data minimisation. Revisit this when the pipeline stores the “About the designated centre” section separately (ADR 0021), and measure any narrower input against the hand-labelled sample before adopting it.
- Keep the processing purpose narrow: send only the report material needed for amenity extraction, and avoid unrelated report sections and personal details that are not necessary for that task.

### 6.4 Processor terms, international transfers and retention

The project should confirm the roles of ClearCare and each LLM provider, and put appropriate processor terms in place where a provider processes personal data on ClearCare’s behalf. Review the data processing agreement, sub-processors, security commitments, deletion provisions and assistance with data-subject rights.

The API providers are US-based. A transfer of personal data to the United States must use a valid Chapter V GDPR transfer route. The EU–US Data Privacy Framework can support transfers to a US organisation only where the relevant legal entity is certified and the processing is within the certification’s scope. Otherwise, the team should assess the use of Standard Contractual Clauses and any required transfer assessment and supplementary measures. Do not assume that a provider’s US location alone confirms the transfer mechanism.

Set a ClearCare retention schedule covering source PDFs, extracted text, request payloads, model outputs, local application logs and DIR/raw/. Define who can access each store, how deletion is carried out, and how long each category is retained. Provider API deletion periods do not automatically delete copies retained in ClearCare’s own infrastructure.

### 6.5 Privacy notice and DPIA screening

The website privacy notice should accurately describe the LLM purposes, the categories of report data processed, the providers/processor roles, any international transfers, retention periods and the rights available to individuals. ClearCare should also screen whether a Data Protection Impact Assessment is required under Article 35 GDPR, taking account of the use of new technology and the possibility of processing sensitive information about older or otherwise vulnerable residents.

## 7. Recommended Safeguards

- Maintain a data-flow description for the amenity-extraction workflow, identifying Anthropic Claude Haiku 5.5 as the default model and the exact API endpoint used. Record GPT-4o-mini as the alternative available via `--provider openai`, together with the data fields sent, outputs received and where outputs are stored.
- Minimise prompts: use only the report sections necessary for the relevant task; remove resident or staff identifiers where they are not required.
- Keep each amenity result linked to its source report, inspection date and supporting page/quotation. Preserve the original HIQA judgement separately from model-derived extraction.
- Use explicit states such as “not mentioned”, “not reassessed” and “insufficient evidence”. Do not convert missing information into “absent”, “compliant” or “resolved”.
- Introduce human review for public-facing AI-generated explanations and any generated explanation that could influence how a family understands a home. Record the reviewer and review date.
- Complete a manual accuracy evaluation for the Claude Haiku amenity extractor using the planned hand-labelled sample of approximately 40–50 homes, and report the results before making accuracy claims. If GPT-4o-mini is retained as an alternative, evaluate it separately on the same labelled sample before comparing performance.
- Publish an Article 14 privacy notice that identifies the HIQA report source and the LLM processing; send the information directly to identifiable providers and persons in charge where contact details are reasonably available. Record delivery attempts and outcomes.
- Where direct Article 14 notice is not reasonably practicable for a particular person, complete and retain a person-specific Article 14(5) assessment before relying on an exemption; do not treat public availability as an exemption.
- Confirm each provider’s DPA, API endpoint, standard retention terms, any Zero Data Retention arrangement, training settings and transfer mechanism. Save a dated copy or link to the terms checked.
- Set and enforce retention periods for internal prompts, outputs and DIR/raw/ files, with restricted access and a deletion process.
- Provide a short AI-literacy briefing for team members operating or reviewing the pipelines, and retain evidence that the briefing was completed.
- Keep a dated HIQA reuse/TDM evidence log covering the exact PSI licence linked by HIQA, robots.txt, relevant metadata, website terms and any TDM reservation notices; recheck periodically.

## 8. Items Confirmed and Items Still Requiring Verification

The responsible roles and target dates below are proposed project assignments for completing the remaining checks. A target date is not evidence that a check has been completed; the owner should enter the actual completion date and retain the supporting evidence when the action is done.

| Item | Current position | Action still required | Responsible role | Target date |
| --- | --- | --- | --- | --- |
| HIQA reuse statement / PSI licence | HIQA states that website information may be reused subject to its latest PSI licence. | Confirm the exact licence currently linked from HIQA and save a dated copy. | Project lead | 11 December 2026 |
| Sections 53A / 53B | Current revised Act contains the research and commercial TDM provisions; 53B wording was amended in September 2026. | Review how third-party API transfer interacts with the 53A research-copy restriction; obtain legal advice if needed. | Project lead with data-protection lead | 11 December 2026 |
| HIQA TDM reservation | Team review reported no GPTBot/ClaudeBot rule and no `tdmrep.json` file. | Repeat checks of `robots.txt`, relevant metadata, terms and report paths; save dated evidence. | Technical lead | 11 December 2026 |
| OpenAI / Anthropic API terms and DPAs | Provider terms are relevant to inputs, outputs, retention and transfers. | Confirm the provider actually used, endpoint, account configuration, DPA, ZDR status, sub-processors and transfer route; retain dated evidence. | Technical lead with data-protection lead | 11 December 2026 |
| Extractor implementation | `pipeline/src/clearcare_pipeline/amenities/manual.py` is the amenity-extraction implementation; ADR 0021 records Claude Haiku 5.5 as the default model and GPT-4o-mini via `--provider openai` as the alternative. | Maintain the implementation and ADR documentation as the workflow evolves. | Technical lead | Ongoing |
| GDPR transparency / Article 14 | Reports can contain personal data about identifiable providers, persons in charge and residents. | Publish the Article 14 notice; send direct notice where reasonably available; document any person-specific Article 14(5) exemption before relying on it. | Data-protection lead | 11 December 2026 |
| GDPR health data | Report details may permit indirect identification even where residents are not named. | Complete a data inventory, Article 6 assessment and separate Article 9 condition assessment where relevant; screen for DPIA. | Data-protection lead | 11 December 2026 |
| AI Act transparency | Article 50 generally applies from 2 August 2026; Article 111(4) provides a 2 December 2026 transition for qualifying providers’ Article 50(2) marking obligations. | Confirm the provider-side transition and assess ClearCare’s separate deployer duties for each public-facing output; document human review/editorial responsibility where relied upon. | Project lead with technical lead | 11 December 2026 |
| Intellectual property | HIQA source rights, project-created materials, database rights and LLM output terms have been identified as relevant issues. | Confirm project ownership and permitted use under team/university agreements; check provider input/output terms and third-party/open-source licences. | Project lead | 18 December 2026 |

## 9. Conclusion

ClearCare is a non-commercial academic project, and the amenity-extraction workflow is already being run as part of that project. The implementation is `pipeline/src/clearcare_pipeline/amenities/manual.py`, documented in `docs/adr/0021-amenities-read-from-reports.md`. ADR 0021 identifies Anthropic Claude Haiku 5.5 as the default model, with OpenAI GPT-4o-mini available as an alternative through `--provider openai`.

The project’s immediate compliance work is to document its non-commercial research purpose and safeguards; confirm the applicable HIQA reuse licence and TDM reservation evidence; assess the section 53A conditions in light of the use of external APIs; verify provider contracts, DPAs, retention and transfer arrangements; publish the Article 14 notice, provide direct notice where reasonably available and document any person-specific exemption before relying on it; determine whether identifiable health data is processed and, if so, identify an Article 9 condition; and record the Article 50 transparency assessment. ClearCare should also clarify ownership and permitted use of its code, prompts, dataset and AI-assisted outputs while respecting HIQA and third-party rights. These are project checks, not assumptions that public availability or academic status resolves every legal issue.

This document is preliminary research and a project compliance working note for the current non-commercial academic project. It is not formal legal advice or a legal opinion on the application of any statutory exception. Any material change in purpose, data, provider, audience or operating context should trigger a fresh review with appropriate legal and data-protection input.

## References and Sources

ClearCare — `docs/adr/0021-amenities-read-from-reports.md`, architecture decision describing the HIQA amenity-extraction workflow and model configuration. Repository implementation: `pipeline/src/clearcare_pipeline/amenities/manual.py`.

HIQA — Disclaimer and reuse policy — https://www.hiqa.ie/disclaimer (HIQA’s reuse statement and general copyright notice.)

Circular 12/2016 — Licence for Re-Use of Public Sector Information — https://circulars.gov.ie/pdf/circular/per/2016/12.pdf (Standard PSI licence conditions; CC BY 4.0 alignment.)

S.I. No. 376/2021 — European Union (Open Data and Re-use of Public Sector Information) Regulations 2021 — https://www.irishstatutebook.ie/eli/2021/si/376/made/en/html (Transposes Directive (EU) 2019/1024.)

Copyright and Related Rights Act 2000, section 53A (revised) — https://revisedacts.lawreform.ie/eli/2000/act/28/section/53A/revised/en/html (Non-commercial research TDM exception and safeguards.)

Copyright and Related Rights Act 2000, section 53B (revised) — https://revisedacts.lawreform.ie/eli/2000/act/28/section/53B/revised/en/html (Commercial TDM exception and machine-readable reservation.)

S.I. No. 567/2021 — Copyright and Related Rights in the Digital Single Market Regulations 2021 — https://www.irishstatutebook.ie/eli/2021/si/567/made/en/print (Inserted section 53B and additional section 53A safeguards.)

S.I. No. 469/2026 — Copyright and Related Rights in the Digital Single Market (Amendment) Regulations 2026 — https://www.irishstatutebook.ie/eli/2026/si/469/made/en/print (Amendments reflected in the revised 2000 Act as at 9 September 2026.)

OpenAI — Data controls in the API platform — https://developers.openai.com/api/docs/guides/your-data (API training and endpoint-specific retention information.)

Anthropic — How long do you store my organisation’s data? — https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data (Commercial API standard retention policy; dated 1 July 2026.)

Anthropic — API and data retention — https://platform.claude.com/docs/en/manage-claude/api-and-data-retention (API retention features and Zero Data Retention eligibility.)

Regulation (EU) 2024/1689 — Artificial Intelligence Act, consolidated version 27 July 2026 — https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02024R1689-20260727 (Articles 4, 50, 53 and Annex III.)

Regulation (EU) 2026/1744 — Digital Omnibus on AI — https://eur-lex.europa.eu/eli/reg/2026/1744/oj (Adds Article 111(4), including the 2 December 2026 transition for providers’ Article 50(2) marking obligations, and changes application dates for high-risk AI requirements.)

European Commission — Guidelines on transparency obligations under Article 50 — https://digital-strategy.ec.europa.eu/en/policies/guidelines-ai-transparency-obligations (Guidelines published 20 July 2026.)

Copyright and Related Rights Act 2000, section 23 (revised) — https://revisedacts.lawreform.ie/eli/2000/act/28/section/23/revised/en/html (First ownership of copyright; includes the employee exception.)

Copyright and Related Rights Act 2000, Part XIII, sections 321–324 (revised) — https://revisedacts.lawreform.ie/eli/2000/act/28/revised/en/html (Database right, maker and ownership provisions.)

GDPR — Regulation (EU) 2016/679 — https://eur-lex.europa.eu/eli/reg/2016/679/oj (Articles 5, 6, 9, 13, 14, 28, 35 and Chapter V.)

Data Protection Commission — Anonymisation and pseudonymisation — https://www.dataprotection.ie/en/dpc-guidance/anonymisation-pseudonymisation (A person need not be named to remain identifiable.)

Data Protection Commission — Special category data — https://dataprotection.ie/en/organisations/know-your-obligations/lawful-processing/special-category-data (Health data is a special category under Article 9.)

European Commission — Data protection adequacy decisions — https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en (EU–US Data Privacy Framework applies to certified participating organisations.)

European Commission — Standard Contractual Clauses — https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/standard-contractual-clauses-scc_en (Transfer safeguards where an adequacy decision does not apply.)

Irish Data Protection Commission — Transfers to third countries — https://www.dataprotection.ie/en/organisations/international-transfers/transfers-personal-data-third-countries-or-international-organisations (Chapter V transfer mechanisms.)
