# Step 17 · Performance and QA

## What changed

The offline file shrank by 18.7% and the hosted build requested 48.9% fewer startup bytes in the local trial. The tower drew 13 fewer calls per resting frame. The software-rendered scene reached the ready state 6.05 seconds later, an 18% increase. Largest contentful paint tracked the heading in both versions. The heading appeared well before the building was ready.

The browser used a CPU-based WebGL implementation. These results support the draw-call and payload reductions. They do not demonstrate an improvement to startup time. One cold trial per version cannot isolate the cost of shader compilation, scene setup or machine load. Measure again on a hardware-accelerated desktop and a physical phone before setting a loading-time or frame-rate expectation.

## Production server

Cold Chromium 158.0.8127.0 in separate fresh browser processes, local Next.js production servers, low tier, 1280 × 800 CSS pixels, DPR 1, inspect mode and reduced motion. The sequential comparison ran after the automated WebGL screenshot jobs. No WAN latency or throttling was added. The graphics device was ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver). No site was published.

| Metric | Step 16 | Step 17 |
| --- | ---: | ---: |
| Next.js first load JS for / | 105 kB | 104 kB |
| Standalone HTML | 186.07 MiB | 151.30 MiB |
| Startup resource transfer | 18.21 MiB | 9.30 MiB |
| Largest contentful paint | 0.83 s | 0.84 s |
| First ready state | 33.50 s | 39.55 s |
| Rest draw calls | 244 | 231 |
| Orbit draw calls, mean | 243.75 | 230.75 |
| Arrival triangles | 674,816 | 676,600 |
| Median synchronized orbit step | 5,874 ms | 4,556 ms |
| Mean synchronized orbit step | 6,328 ms | 4,676 ms |

The offline payload changed from 195,108,534 to 158,651,495 bytes (-18.7%). Initial resource transfer fell by 48.9%. Resource transfer sums Resource Timing transferSize, excluding the main HTML navigation. First Load JS reflects the route budget. It excludes deferred WebGL code and models. The standalone file embeds its resources, so the browser still has to parse a large file. Its sizes are binary MiB.

LCP measures the visible page element identified in startup.json. Canvas rendering is outside that metric. The new local result was below 2.5 s in this run. The ready flag is the application's own loading signal. Neither number establishes field LCP or interactive speed on the public internet.

The synchronized trial issued five camera turns with a one-pixel WebGL readback after each, discarded the first turn and used the other four samples. This forces GPU completion and captures a very slow software path. The tower test compares resting and average turning draw calls against the existing 110% ceiling. See qa/step17/startup.json and startup.log. This is a short sample, separate from the historical 120-frame hardware benchmark. It cannot certify the 60 FPS desktop or 30 FPS mobile targets.

## Production view captures

The two metrics.json files also include navigation and six unsynchronized animation-frame intervals from the screenshot run. Other builds and captures were running concurrently. These figures document contention and are unsuitable for ranking performance. The median intervals were 6,499 ms and 13,028 ms. LCP was 1.20 s and 2.87 s. The ready signals appeared after 52.59 s and 102.63 s.

| State | Calls 16 | Calls 17 | Triangles 16 | Triangles 17 |
| --- | ---: | ---: | ---: | ---: |
| arrival | 244 | 231 | 674,816 | 676,600 |
| level-1 | 195 | 187 | 1,259,568 | 1,261,448 |
| level-7 | 231 | 219 | 1,268,716 | 1,270,500 |
| level-11 | 242 | 230 | 1,315,399 | 1,317,183 |
| hover-A1 | 231 | 220 | 1,268,716 | 1,270,508 |
| A1 | 196 | 194 | 357,758 | 963,035 |
| hover-A2 | 231 | 220 | 1,268,716 | 1,270,508 |
| A2 | 208 | 203 | 950,579 | 1,143,646 |
| hover-A3 | 231 | 220 | 1,268,716 | 1,270,508 |
| A3 | 204 | 199 | 881,442 | 1,111,926 |
| hover-A4 | 231 | 220 | 1,268,716 | 1,270,508 |
| A4 | 196 | 194 | 513,544 | 984,675 |
| level-ground | 192 | 185 | 350,618 | 352,546 |
| level-basement | 153 | 148 | 616,559 | 616,679 |
| level-basement-2 | 151 | 146 | 570,737 | 570,857 |
| level-terrace | 245 | 232 | 674,912 | 676,696 |
| terrace-night | 245 | 233 | 674,912 | 687,612 |
| tower-night | 244 | 232 | 674,816 | 687,516 |
| phone | 245 | 232 | 674,912 | 676,696 |
| phone-7 | 241 | 229 | 1,315,323 | 1,317,107 |

For example, focusing on A1 changes the number of calls from 196 to 194, but the rendered triangle count rises from 357,758 to 963,035. Keeping the other three homes visible at 15% opacity requires submitting their geometry even where they are faint. A lower draw count does not guarantee a faster frame.

Draw counts use Three.js renderer counters for the last completed frame. Occlusion, camera position and viewport can affect totals. Focused flats may include translucent geometry from neighbouring flats during the selection treatment. The room gallery uses supplied photos after selection.

## Memory and idle rendering

At arrival, the direct material texture estimate was 33.60 MiB before and 33.60 MiB after. This estimate uses dimensions, bytes per texel and mipmaps for unique direct material texture properties. It excludes shader uniforms, shadow maps, prefiltered sky targets, framebuffers, compressed CPU resources and driver overhead. The eight extra contact maps add up to about 33.33 MiB if all are decoded to RGBA8 with full mip chains. Only the roof map is needed for the initial model. Gallery photographs use browser images. No exact VRAM measurement was available.

| Sample | Frame | Geometries | Textures | Shader programs | JS heap estimate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Idle start | 100 | 107 | 34 | 86 | 64.85 MiB |
| 2.5 seconds later | 100 | 107 | 34 | 86 | 64.85 MiB |
| A1 return 1 | 106 | 107 | 34 | 86 | 64.85 MiB |
| A1 return 2 | 112 | 107 | 34 | 86 | 64.85 MiB |
| A1 return 3 | 118 | 107 | 34 | 86 | 64.85 MiB |

The idle interval recorded 0 additional frames over 2.5 seconds. All three returns had the same counts of geometries, textures and shader programs.

The revisit sample opens A1 from Floor 7, then backs out to that level three times. The cache retains the model families already visited. Chromium reports a coarse JS heap figure. Three cycles are a short regression check, insufficient to exclude long-term leaks. Integrated GPU hardware, physical mobile devices, Safari and sustained thermal behaviour were not tested.

## Increment checks

| Phase | Unit tests passed | TypeScript | Offline build | Production build | Visual evidence |
| --- | ---: | --- | --- | --- | --- |
| 0 | 78 | Pass | Pass | Pass | phases/0.jpg |
| 1 | 79 | Pass | Pass | Pass | phases/1.jpg |
| 2 | 80 | Pass | Pass | Pass | phases/2.jpg |
| 3 | 81 | Pass | Pass | Pass | phases/3.jpg |
| 4 | 83 | Pass | Pass | Pass | phases/4.jpg |
| 5 | 84 | Pass | Pass | Pass | phases/5.jpg |
| 6 | 85 | Pass | Pass | Pass | phases/6.jpg |
| 7 | 86 | Pass | Pass | Pass | phases/7.jpg |
| 8 | 87 | Pass | Pass | Pass | phases/8.jpg |
| 9 | 88 | Pass | Pass | Pass | phases/9.jpg |

## Review scores out of ten

These are subjective review scores. They reflect the visual comparisons, measured loading cost and breadth of testing. They are independent of any marketing target.

| Criterion | Step 16 | Step 17 | Main reason |
| --- | ---: | ---: | --- |
| Visual quality | 7.6 | 8.3 | Better façade materials, floor contact and night lighting. Live geometry is less detailed than the gallery photography. |
| Interaction | 7.8 | 8.5 | Clearer selection and smoother transitions with a skip action. Hardware motion remains to be assessed. |
| Mobile usability | 7.2 | 8.1 | More separation of targets and an uncluttered viewing mode. Small screens still require zooming. |
| Performance | 6.5 | 7.4 | Lower transfer size and fewer tower draw calls. The software scene took longer to become ready. Hardware speed remains unverified. |
| Production readiness | 7.0 | 7.9 | More regression checks, asset integrity records and explicit demo data. Field validation and a marked parking schedule remain open. |
