# Step 17 · Architectural review and remaining questions

## Parking and shared circulation

The basement drawing lists 38 cars. Its linework contains 39 parking outlines. Two locations each have two complete traces. Grouping identical coordinates leaves 37 distinct positions. Each ordinary location has 17 constituent paths and each repeated location has 34. Viewer identifiers 12 and 14 mark the repeats, highlighted in red on the annotated basement sheet. These numbers are internal to the viewer.

Both decks retain the supplied shared footprint. An architect-marked location or revised schedule is needed to confirm a 38th space. A separate layout for the lower basement could not be established.

Using the Ground driveway as a scale control, the largest absolute coordinate residual across the registered lift, door, stair, landing and ramp controls is 6.90 mm in model space. This measures agreement between PDF traces at the selected controls. It cannot establish survey tolerance, structural compliance, headroom, turning clearance or longitudinal ramp gradients. The south extent is sheet-specific. See qa/step17/drawings/registration.json and drawing.log. No adjoining east block was introduced.

## Levels and rooms

The preserved model uses a 6.31 m Ground zone, eleven 3.21 m storeys and a roof datum of 41.62 m. A1 is southwest at 2,788 sft, A2 northwest at 2,826 sft, A3 northeast at 3,037 sft and A4 southeast at 2,790 sft. Level 1 shares the typical flats as requested. The areas are the architectural schedule values. The two green courtyards remain part of Ground. The existing footprint, entrance, access roads, lifts, stairs, balcony openings and terraces were retained.

The audit combines source-sheet registration, architectural regression tests, image review and file integrity comparison. The full-sheet rectangles show apartment extents. All original GLBs, Blender and gallery sources remain intact. The tests check relationships and representative surveyed openings. I did not independently retrace every fixture, furniture edge and door swing in every Blender scene. Historical project assumptions below describe prior source conflicts.

## Presentation

Environment maps approximate sky and city reflections. The evening scene uses local emissive shading. Contact shading is baked from the model's height field. Shared colour atlases allow estimates by colour, orientation and height but cannot identify every fabric or alloy independently. The roof photographs have calibrated poses. Other rooms retain framed photographic transitions wherever an exact camera transform is unavailable. Water animates during active draws so an idle scene can sleep.

The WebGL version uses live models. The no-WebGL fallback retains Step 16 orbit stills, rendered plans and photo navigation. It cannot reproduce live shader changes or full 3D parallax. Evening guests remain in the photos. Unit prices and availability are examples only. See PERFORMANCE.md for the browser and device limits.

---

# Assumptions and open questions

## Step 16 · Night gallery

- The original night scene defines the architecture and materials. The 15 camera markers determine framing and the order of the photos. The plan has its own slot and both lighting modes retain the existing mapping of 11 hotspots to opening photos.
- The party takes place on the pool decks, in the main pool and on the lawn. The gym and yoga garden remain clear for exercise. Eight new groups use AI-generated transparent guest imagery on camera-facing planes in Blender. The figures and temporary lighting are staged for still photography only.
- The supplied file was saved by a newer Blender build. The 4.3.2 exporter reported a version warning. See the [camera and mesh checks](qa/step16/camera-check.log) and the [render settings](scripts/evening/README.md). The unmodified source and the separate staged copy are both in the project.
- Earlier release notes describe their original state. This release supersedes the morning-only gallery behavior.

## Step 15 · Terrace B

- The new rooftop and all 15 photographs replace the previous terrace set only. The new WebPs depict morning light. Day and Night remain independent settings for the live model and orthographic plan.
- The tower owns the structural slabs, crown and skyline. The web model omits the Blender proxy building and horizon, retains the tower datum of 41.62 m and maps Blender east, north, height to local west, up, north as `(6.38629 − east, 0.42 + height, north + 13.0835)`. Buried portions of the mesh are clipped below the top slab. This is a visualization alignment.
- The supplied file reports Blender 4.5.92. The export used 4.3.2, which issued a newer-version warning. The packaged source was never resaved. The browser uses simplified planting, a turf texture, vertex colours and web lighting. Camera-facing residents stay in the original photographs. The live model omits those flat cutouts to keep the orbit clear.
- The plan hides roof covers for legibility. Marker 11 and the children's pool both open C01 because this camera stands on the raised deck facing the shallow basin. The other camera angles are available in the filmstrip. Earlier terrace notes below describe prior versions.

## Step 14 · Alignment and open items

- The two uploaded basement PDFs are identical. The combined drawing and the stilt drawing both date to 18 August 2026. We found no second layout with a different parking count. The 37 unique positions include viewer bays 12 and 14 once each. The southwest rectangle and the unmarked space beside the central stair stay unassigned. SGA needs to mark the 38th location or revise the schedule.
- The 18 ft dimension across the basement ramp controls the width. The adjacent driveway text says 5.4 m. The two values differ. Ground uses its dimensioned 8 m drive as a scale reference. The fitted positions in [the alignment record](qa/step14/drawing-audit.json) supersede the previous approximate registration. Neither drawing gives survey-grade tolerances.
- The Ground ramp opening stops at the east courtyard edge. The basement ramp extends farther south in plan. The basement south stair opens west while the Ground stair opens north. These are deliberate differences. The blue and purple guides in [the check view](qa/step14/Alignment.html) are references only.
- The checks cover plan coordinates. The two decks retain their local zeros and illustrative rises. No vertical connection, headroom, riser count for a full storey, gradient or construction level is certified. A dimensioned section through the ramp and cores with finished floor levels is required to resolve these items.

## Step 13 · Basement 01 and 02

- The one-page SGA sheet in `incoming/drawings/basement.pdf` is labelled BASEMENT 01 & 02 and dated 18 August 2026. Both levels use its single layout. The printed count is 38. The PDF has 39 bay paths at 37 distinct positions, including two coincident pairs. Each deck shows cars in those 37 positions. The southwest outline and the space near the central stair have no assigned parking use. Please confirm the location of the remaining listed space. Bay numbers are viewer references.
- PDF coordinates are in points. The 18 ft ramp dimension sets the plan scale at 5.4864 m across 52.645 points. The nearby 5.4 m drive label and 4.5 m aisles remain on the architect’s drawing. The ground lift core sets the registration origin. The 52 red rectangular traces were interpreted as structural members. The plan overlay can be checked in `qa/step13/Compare.html`.
- No basement levels or longitudinal sections are given. Each deck uses a local zero. The ramp has an illustrative 0.80 m rise for legibility. Stair risers, cut heights, car shapes, paint, finishes, road markings and striping are schematic. Only the drawn two-way ramp is represented. The animation spacing has no construction meaning. A section and separate ramp details would be needed to fix vertical positions and connections.
- The shared parking photograph is the sole existing gallery image. Each of the 42 targets per deck opens that view. The models use the plan for geometry even where a photograph differs.

## Step 12 · A1 and common areas

- A1 was traced from the southwest unit of `incoming/drawings/full.pdf` and scaled to the existing A1 footprint. The same A1 model and photos apply on floors 1–11. The reference furniture, planting and finishes come from the furnished plan and room views. These are presentation models. They do not establish construction heights, exact joinery or hidden details.
- The A1 input grid is an 814 × 908 preview of the cropped drawing. The modeled extents are x 13–804 and y 17–890. The 1.03 m overview cut and 1.36 m room cut expose the furniture. Ground uses a 1.36 m wall cut. Glazing, steps, rail heights and leaf swings are schematic where the plans lack detail.
- The Ground scene uses the stilt drawing registration in `data/stilt.ts`, including 50 wall runs and 44 pier rectangles. The +1 foot deck is 0.3048 m above the project datum. Small offsets keep the lawn and ramp materials visible. The two ramps are shown at the entrance grade with arrows. Basement depth and longitudinal slopes remain unspecified. The existing parking levels are unchanged.
- The stilt drawing’s eight banquet table centres take precedence over the alternate chair-row setup in some photographs. Dining furnishings, play equipment, loose furniture and planting use the furnished reference. No new room photos were generated.
- Fifteen Ground zones have their own photographs. Other targets reuse labelled reference views of the corresponding office, washroom, lobby, lift lobby, kitchen, site or parking. The 21 common photographs remain in the original gallery. All 31 targets remain selectable. The exact image bindings are in `data/common.ts` and `data/gallery.ts`.
- Blender material nodes and light rigs are retained in the editable files. The lightweight web exports use vertex colours and the existing scene lighting. Browser colour and shadow detail therefore differ from Cycles and the gallery renders. The four drive surfaces are already present in the site, so the Blender copies are excluded from the web export.
- The software fallback retains the photographed overviews and overhead furnished plans. Live 3D interaction requires WebGL 2. Earlier notes below describe previous releases.

## Attached roof · Step 9

- The terrace uses the supplied Blender geometry at metre scale. The tower axes point west, up and north. The conversion uses local coordinates `(6.38629 - x, z + 0.42, y + 13.0835)`. The roof group stays at 41.62 m. This places the finished surface just above the existing slab. Minor offsets at the perimeter reflect differences between the Blender edges and the pre-existing tower.
- Registration uses the outside footprint, the bridge between wings and the north pool. No survey coordinates were provided. This alignment is for visualisation.
- Existing structure supplies the soffits, façade and the floors below. The city background, stand-in mass below the deck and buried slabs in the source were excluded. Below-deck fill stops 0.28 m beneath the Blender origin to clear the upper residential storey. The landing screen ends below the water, and the inward return on the narrow northeast crown fin stops outside the coping.
- The browser model uses simplified mesh detail, vertex colours, real-time shading, low-cost pool illumination and the project lawn texture in place of individual grass blades. The material treatment approximates the Blender shaders. The original scene remains unchanged.
- The 3D roof is visible while orbiting the tower. Selecting the roof opens the photographic plan and its paired day and night galleries. Cached fallback images have fixed elevation.

## Photographic selections and rotation · Step 8

- The north-up image defines the photographic terrace. Its outer coping is fitted to the existing model extents on the 41.62 m roof datum with the plant overhangs preserved. The two voids and the notch at the south stairs remain transparent. Selecting Terrace replaces the visible roof with one registered photograph.
- The source renders indicate the poolside lounger view, west deck, exercise garden and dining platform. Their marker coordinates are visual estimates in the north-up plan, not surveyed camera locations. Markers keep their positions between day and night. At shallow angles overlapping labels compact and separate while the clickable zones stay in place.
- Every angle uses the same photos, including any lettering and shadows baked into them. Turning a photograph cannot reveal hidden faces, change occlusion within furniture, or show the underside. The camera stays above the sheet so the projection and hit testing remain well defined.

## Current furnished views

- The residential views start at 45° and turn freely in azimuth. Ground starts at the original northwest capture heading. Parking and the whole tower retain their existing controls.
- The home orientation follows the project axes. A2 and A3 sit north of A1 and A4. A3 projects farther north than A2 in the floorplate data. The offset is intentional. The traced outer edges establish the registration and do not certify internal drawing dimensions.
- The four renders and the Ground photo use the supplied transparent WebPs. The 1440 px and 4096 px assets have identical registration. The 4K upgrade starts above 1.01× to avoid tiny pinch fluctuations at rest. User agents may cache a previously decoded image after reset.
- The model pin route was redirected with approval. A legacy flat URL and an explicit `view=3d` link open the furnished plan. An explicit 3D pin index is discarded. Regular `view=plan&shot=N` URLs keep the room. The old standalone model utilities are retained outside the active flat selection flow.
- Each Ground hotspot follows its position in the existing northwest render. Its outline is approximate where walls hide boundaries. The overhead plans remain the place to check the drawing. No area, plan, photo or parking allocation changed.
- Historical notes below describe earlier Step 7 views. The selected apartments and Ground no longer use the procedural room geometry or GLB loader.

## Step 7 decisions and open questions

- The instruction to repeat the typical plan for 1–11 takes precedence over the printed “2nd to 11th” range. Floor 1 uses the same four areas. Prices and availability remain mock data. The terrace datum is 41.62 m. The old tenth-floor slice stays intact, with the final planted screen and crown at the new top. The north reference predates this storey change and includes the removed neighbour.
- All four flats use procedural geometry because no apartment GLBs were included. The existing PDF register gives the outer plates and common core. Interior partitions and openings are local traces from the typical drawing. The supplied furnished views guide fixtures and props. Section heights, colours, props, cut glazing, contact shading, planting and door gaps are visual approximations. This is a presentation model. Use the issued drawings for dimensions.
- Ground keeps the Step 6 zone traces and furniture arrangement. The shared driveway remains continuous and each of its four polygons lifts as an illuminated edge. Only existing photographs are shown. Parking targets open the same shared parking image. Car colours, placement within each symbol and displayed bay numbers are visual aids.
- Both parking sheets describe the same layout. The sheet lists 38 spaces, with 37 readable parking symbols. Each level therefore shows the same 37 cars. There is no verified second allocation, basement section or ramp gradient. Separate cut planes use the same reference datum. Rise and separation in the exploded view are animations. The shallow ramp relief indicates direction only.
- If available, please supply the marked location of the remaining bay and a basement section with levels and gradients. A distinct second-deck drawing would take precedence over the shared sheet. The future Blender export still needs a visual check against the plan.

## Ground and site in Step 6

The stilt drawing governs the new layout. The plan shown in the viewer combines the traced walls, glass, piers, site and hall layout with finishes and furniture imagery from the previous overhead render. This is a projective cutaway over the 3D shell. Minor furniture, door leaf and finish details are illustrative. The drawing is marked N.T.S. Use the architect’s issued dimensions for construction checks.

| Drawing check | Decision |
| --- | --- |
| Site and approach | Follow the angled north boundary and use its break for vehicles. This alignment is an interpretation of the break. The separate main entrance is at the lobby steps. The 40 ft north road, 30 ft side roads and 8 m drives follow the labelled sides. |
| Building entry | The driveway is at ±0. The +1 ft mark establishes the interior deck. Other internal level changes are unconfirmed. Sills, door heights, glass types, finishes and furniture profiles are indicative. |
| Halls and kitchen | The stilt plan places eight round settings in the west banquet hall. The stage is on its east side. Leave the dining floor clear where the drawing shows no furniture. Keep the southeast kitchen and access from Dining to the southern service landing. The service label refers to access, with no claim of a separate room or area. |
| Courts | Retain 184 sq yd west and 144 sq yd east. The outline of the east court clears the stair. Do not infer an additional door to the east court. Play equipment in the earlier imagery is a design study. |
| Basement | Both supplied basement PDFs were identical. The common Basement 01 and 02 drawing shows 4.5 m aisles. The stilt sheet labels the ramp drive 5.4 m. The two independent plan traces place lift centres, stair runs and the ramp axis within approximately 0.1 m of one another. This is a registration check. No longitudinal section or basement depths were supplied. |
| Gallery | 15 selections have assigned room imagery. The remaining 16 use marked related views, including the driveways, lift cars, stairs, second office, service access and repeated washrooms. Gallery photos, 45° studies and walkthrough retain their original compositions. They can differ in furniture, planting and exterior details. |

## Typical-floor presentation in Step 5

- The supplied drawing is titled TYPICAL FLOOR PLAN (2ND TO 11TH FLOOR). Step 7 applies the same footprint to all eleven selected levels.
- The drawing shows one passenger lift opening west and one service lift opening north. The generic project record counts two passenger lifts. The furnished floor follows the two labelled shafts visible on this sheet. The east stair lands to the east and the south stair lands to the south. The main corridor measures 10 feet clear. The spaces beside the central bridge stay open.
- The Step 5 artwork remains in Full plan mode. The selected floor now uses solid geometry. The four apartment footprints track the drawing. Existing interior renders retain their original furniture, room labels and small differences in door, wall and window position. Use the drawing for construction measurements.
- Stone tiles, brass edges, shadows, handrails and lift finishes are presentation choices. The baseline tower geometry and original apartment galleries remain unchanged.

## Drawing register

The source PDFs are in `incoming/drawings`. Only processed images from `public` are used by the viewer. The earlier project and the original Step 1.2 archive supplied the shared source, the first three flats and the baseline for the comparisons.

| Source | Decision |
| --- | --- |
| `full.pdf`, typical floor plan | The title says 2nd to 11th floor. Step 7 uses Floor_01 through Floor_11 as instructed. |
| `ALLFLOORS.pdf`, area drawing | All four printed figures agree with full.pdf and the brief. No differences. |
| `common.pdf`, 18.08.2026 | The sheet is titled Stilt Floor Plan. The viewer calls this single level Ground. The printed ±0 and +1 ft marks are retained in the drawing. |
| SGA design presentation, 15.12.2026, 12 pages | Pages 3–5 show Reception, 6 shows Waiting Area and 7–11 show Banquet Hall. These are the nine embedded renders. The other pages have no further named room renders. |
| `incoming/basement/Basement-layout.webp`, 18.08.2026 | The screenshot is headed BASEMENT 01 & 02. One shared drawing supports two selectable cutaways. The matching basement.pdf was checked in Step 6 and is included in incoming/drawings. No vertical section was available. |

## Residential areas

| Flat | Wing | full.pdf, sft | ALLFLOORS.pdf, sft | Applied on floors 1–11, sft |
| --- | --- | ---: | ---: | ---: |
| A1 | SW | 2,788 | 2,788 | 2,788 |
| A2 | NW | 2,826 | 2,826 | 2,826 |
| A3 | NE | 3,037 | 3,037 | 3,037 |
| A4 | SE | 2,790 | 2,790 | 2,790 |

The labels are reproduced as sft without inferring a carpet, built-up or saleable area definition. Price and availability remain the original samples, with `mock: true`. Updating area has no effect on the stored sample amounts. The residential layout, areas, plans and photographs are shared. The frozen Step 1.2 facade keeps its existing level-specific fin, screen, planter and hanging-garden details. No residential or terrace geometry was altered.

## Ground schedule from common.pdf

| Printed label | Printed area |
| --- | ---: |
| Co.working space | 364 SQFT |
| Office, twice | 125.8 SQFT each |
| Reception | 258 SQFT |
| Multipurpose room | 484 SQFT |
| Indoor games room | 749.7 SQFT |
| Banquet hall | 2002.2 SQFT |
| Stage | 191 SQFT |
| Dining hall | 1611 SQFT |
| Kitchen | 192 SQFT |
| Men washroom, two by the entrance | 83 and 79 SQFT |
| Women washroom, by Dining | 61.6 SQFT |
| Men washroom, by Dining | 42.4 SQFT |
| Tot-lot area-01 | 144 SQ.YDS |
| Tot-lot area-02 | 184 SQ.YDS |

The two northern rooms both read MEN WASHROOM. Please confirm that repeated label before publication. The stage and hall labels remain separate. There is no inferred combined or net area. Main entrance, lobby, waiting area, lifts, stairs, drives and ramp approaches have no printed area in this sheet. No figures were computed for them.

The two green tot-lots are the open courts. Ground adds no roof above them. The pre-existing upper slab boundaries remain frozen where they overhang. The main entrance and the spaces by the drives are traced from the Ground sheet. Repeated office names and stair labels have distinct IDs and highlighted locations. Drive strips can be selected on the model, in the directory or on the drawing. The exterior follows the traced site boundary.

## Vertical and drawing limits

- The Ground group starts at ±0. The first floor stays at 6.31 m. The existing slab underside is at 5.86 m. The common finish uses the drawn +1 ft mark, with the original at-grade site outside. Upper storeys keep their 3.21 m pitch. The raised terrace datum is 41.62 m.
- These approval drawings say N.T.S. The viewer uses approximate plan traces registered by the printed 8 m drive and the basement 18 ft [5.49 m] reference. Numerical areas come only from the labels. Use issued dimensional drawings for construction.
- Wall and glazing spans extend to the existing slab underside. Sill, door-head and structural section details are unavailable. Openings are represented by gaps or glazing. Selecting Ground lowers the wall layer for visibility. The ramp, stairs, lifts and stage use plan markings where heights or gradients were absent.
- The basement sheet prints **38** car spaces once. I can identify **37** triangular bay markings. The unlabeled rectangle beside the stair has no parking symbol. The viewer reports 38 as printed and traces the 37 identifiable bays. Confirm the remaining bay and whether 38 applies to one level or both. No total was multiplied and no area was inferred.
- Both basement groups show the shared outline, columns, parking, ramp, stairs and lift cores as separate horizontal slices at the cut plane. No reliable basement depth, ramp slope or second layout was supplied. True vertically separated volumes would need a section or level datums. The current viewer adds a car at each clear symbol.
- The existing gate, canopy, booth, barriers, cars and landscape are presentation elements. Their placement was adjusted to follow the angled site. The canopy width, gate design and street context are indicative.

## Images, order and open items

All four flat plans are the supplied portrait WebP exports. Each flat uses its eight individual numbered renders. Overview collages, prompts, guides and the Blender file do not form part of a photo sequence. The viewer preserves each furnished image as supplied, including margins. The four flat images retain their original orientation. The drawing alignment and view cones indicate approximate positions only.

| # | A1 | A2 | A3 | A4 |
| ---: | --- | --- | --- | --- |
| 1 | Living and Drawing | Living and Drawing | Living and Drawing | Living and Drawing |
| 2 | Dining and Kitchen | Dining and Kitchen | Dining and Kitchen | Dining and Kitchen |
| 3 | Master Bedroom and Dressing | Master Bedroom and Dressing | Master Bedroom and Dressing | Master Bedroom and Dressing |
| 4 | Master Toilet | Master Toilet | Master Toilet | Master Toilet |
| 5 | Children’s Bedroom | Children’s Bedroom | Children’s Bedroom | Children’s Bedroom |
| 6 | Guest Bedroom | Guest Bedroom | Guest Bedroom | Guest Bedroom |
| 7 | Pooja | Pooja | Puja | Pooja |
| 8 | Outdoor Balcony | Dining Balcony | Outdoor Living | Outdoor Living |

### Common-area images in Step 4

The previous Step 4 overhead view used the exterior corners. Step 6 replaces its active plan with the registered stilt plate. Use the original stilt drawing to verify geometry. The alternate overview studies and oblique views are for visual review only. Step 5 replaces the separate residential picture board with the connected plan described above.

The additional camera positions and directions are estimated. The entrance image is the view into the lobby. The office image is assigned to the east office and shared as a representative view for the west office. The 83 sq ft washroom is the source for the other washroom references. The lift lobby view is shared with the lifts and adjacent stair. Both ramps reference the available parking image. Driveways and the other stair use the site views. References are labelled in the room panel. Both basements show the same parking view and drawing.

Tot-lot area-01 is the east court of 144 sq yd. Tot-lot area-02 is the west court of 184 sq yd. The lift lobby selection sits in the existing central passage and has no separate assigned area. To refine the estimated camera pins, see [editing instructions](CHANGELOG.md).

## Step 10
- Only A3 has a newly supplied source model; the other flats and Ground still use their Step 9 photographic presentation and orbit behaviour. Floor 1 remains unchanged as requested.
- The live cutaway is a web-optimized form of the submitted model, with material swatches, simplified surfaces and a low wall cut rather than a reproduction of the full offline renderer. The exact provided room photographs remain available in their gallery.
- Room regions come from the model's local wall bounds; the dining/kitchen and outdoor photos are shared by the spaces they depict. No new photos are synthesized. The dimensioned PDF plan is available separately. The new terrace amenity hotspots align to the existing roof registration and share the closest supplied view where no independent render was provided.
- On non-WebGL devices, the existing plan and cached-orbit fallback remain available instead of live geometry.

## Step 11 · Source and display choices

- The new A2 and A4 uploads apply to every residential floor. Each scene uses its local metric coordinates with east converted to site negative X and north to positive Z. Model centres follow the existing floor plates. The original tower envelope and shared corridor remain in place.
- The browser uses compressed, open-top sections with a 1.36 m cut, vertex material colours, translucent glass and the viewer's lighting. Exterior backdrops, off-plate corridor scenery and objects above the section are excluded. Blender shader graphs, studio lighting and full-height ceilings remain in the source files.
- The new uploads contain Blender scenes. A2 and A4 keep the eight existing photos each. Their room polygons follow the supplied wall bounds. Where one image covers adjoining rooms, both hotspots link to the same shot. Areas without a relevant photograph have no invented image.
- A3 uses its Step 10 model and PDF-derived assets on all floors. A1, the shared overhead board, Ground, both basements and the rooftop keep their existing assets. The software fallback uses furnished plans and galleries.
