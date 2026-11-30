package ie.clearcare.api.centres;

import java.time.LocalDate;

/**
 * A centre's newest loaded inspection report. date is null when the report gives none. judgements
 * is how many regulations that report judged each way (CCARE-329), for the search card's bar; it is
 * null when the report judged none. The report comes from centre_report, which holds no thematic
 * inspections, so today none is null.
 */
record LatestInspection(LocalDate date, Judgements judgements) {

  /**
   * The regulations one report judged Compliant, Substantially compliant and Not compliant, each
   * regulation once. The judgement text is matched as the site matches it: case and spacing aside.
   */
  record Judgements(long compliant, long substantiallyCompliant, long notCompliant) {}
}
