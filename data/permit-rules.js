/* The Grove · Rules & Requirements · Permits. Read from the agency's own page, never from memory. Each rule set shows in
   Rules & Requirements › Permits with a Verify tick; Producer Hat relies on a rule set only once it's ticked Verified.
   nyc_lss: NYC Film Office (MOME), "When a Permit is Required" (sections 9-01 and 9-02 of the film permit rules), read
   Dec 15, 2026 at https://www.nyc.gov/site/mome/permits/when-permit-required.page. The Grove calls working inside these
   conditions "Limited Size & Scope": no MOME film permit is needed (an optional Letter in Lieu of Permit can be requested). */
window.GROVE_PERMITS={
  nyc_lss:{name:'NYC · No film permit needed (Limited Size & Scope)',agency:'NYC Mayor’s Office of Media and Entertainment (Film Office)',
    src:'https://www.nyc.gov/site/mome/permits/when-permit-required.page',read:'2026-12-15',
    // every condition has to hold; k = what The Grove checks it against
    cond:[
      {k:'camera',t:'Camera support is hand-held or a tripod only',full:'A hand-held camera or a camera on a tripod, with hand-held props and/or hand-held equipment (bounce boards, boom mics). Anything beyond that is an equipment package and needs a permit.'},
      {k:'excl',t:'No exclusive use of City property',full:'The production does not assert exclusive use of City property (no holding the sidewalk, street or park area).'},
      {k:'props',t:'No prop weapons or prop vehicles',full:'No prop weapons or prop vehicles.'},
      {k:'stunts',t:'No stunts and no actors in police uniform',full:'No stunts on set and no actors in police uniform.'},
      {k:'park',t:'No parking privileges for production vehicles',full:'No parking privileges requested for production vehicles (personal cars, minivans, SUVs and pickup trucks are not production vehicles).'},
      {k:'nypd',t:'No NYPD or FDNY assistance needed',full:'No need for NYPD or FDNY assistance.'}],
    letter:'Optional Letter in Lieu of Permit, for exterior City-owned public property, when no permit is needed and no one else’s permit covers it.'}
};
