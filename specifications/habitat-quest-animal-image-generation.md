# Habitat Quest Animal Image Generation

## Purpose

Create a consistent, reusable illustration library for Habitat Quest and future
games. Keep the original generated contact sheets and the cropped animal files
in shared `data/images/` folders rather than inside a single game's folder.

## Batch 1

Batch 1 supplies all 15 animals currently used by the curated habitat matching
pool, plus Tiger, which is used in Mystery Animal. The first 15 animals have one
habitat assignment in that pool; do not add habitat backgrounds or visual clues
to the illustrations. The game should teach the habitat match itself.

### Fixed cell order

Read left to right, then top to bottom. Keep this order for the generated sheet
and when cropping it.

| Cell | Animal | Game ID | Current habitat use |
|---:|---|---|---|
| 1 | Zebra | `zebra` | Grassland |
| 2 | Lion | `lion` | Grassland |
| 3 | Monkey | `monkey` | Rainforest |
| 4 | Parrot | `parrot` | Rainforest |
| 5 | Toucan | `toucan` | Rainforest |
| 6 | Sloth | `sloth` | Rainforest |
| 7 | Jaguar | `jaguar` | Rainforest |
| 8 | Anaconda (green anaconda) | `anaconda` | Rainforest |
| 9 | Polar Bear | `polar-bear` | Polar |
| 10 | Tuna (bluefin tuna) | `tuna` | Ocean |
| 11 | Dolphin (bottlenose) | `dolphin` | Ocean |
| 12 | Sea Turtle | `turtle` | Ocean; the in-game name is “Turtle” |
| 13 | Octopus | `octopus` | Ocean |
| 14 | Starfish (sea star) | `starfish` | Ocean |
| 15 | Seahorse | `seahorse` | Ocean |
| 16 | Tiger (Bengal tiger) | `tiger` | Mystery Animal; extra for the matching set |

## Reusable generation prompt

Use this prompt for Batch 1. Batch 1 is intentionally on a plain background.
For later batches, retain the grid and illustration conventions, and habitat
scenes may be included as described in Batch 2 below.

```text
Create one high-resolution square 1:1 contact sheet containing exactly 16
separate animal illustrations in a precise 4-column by 4-row grid. The image
must be square, with no outside margin. Every cell is exactly one quarter of
the image width and one quarter of its height. Place exactly one animal in
each cell, in the order below, left to right and top to bottom. Keep each whole
animal inside the central 75% of its cell, centered, with generous clear space
around it so every cell can be cropped into its own square image. Do not let
any animal cross a cell boundary. Do not add visible grid lines or gutters.

Art direction: polished, friendly natural-history illustrations for a
children's learning game. Use the same clean, softly textured 2D storybook
illustration style, level of detail, approximate scale, and gentle studio
lighting for all 16 animals. Use a species-appropriate angle that makes each
animal recognizable. Use accurate animal anatomy and natural species colors.
Show each animal's full body, alone, in a calm,
easy-to-recognize pose. Use the exact same plain very-light warm ivory
background in every cell, with only a small soft ground shadow where
appropriate. Ocean animals should also be isolated on this same plain
background; do not draw water or scenery. The background must not suggest a
habitat.

Do not include any words, labels, letters, numbers, logos, badges, frames,
borders, dividers, scenery, plants, water, props, extra animals, repeated
animals, or cropped body parts. Do not combine cells or change the listed
order. Each image must remain clearly separated by its position in the exact
4-by-4 grid, while the cell backgrounds remain identical and seamless.

Cell order:
1. Zebra, with clear black-and-white stripes.
2. African lion, with a recognizable mane.
3. A recognizable tree-dwelling monkey.
4. A colorful parrot, shown as one bird.
5. Toucan, with its large distinctive beak.
6. Three-toed sloth, with long curved claws.
7. Jaguar, with clear jaguar rosette markings; not a leopard.
8. Green anaconda, one complete snake body arranged neatly without overlap.
9. Polar bear, with white fur and a full visible body.
10. Bluefin tuna, with a streamlined fish body and visible fins.
11. Bottlenose dolphin, with a recognizable curved dorsal fin.
12. Sea turtle, with a hard shell and visible flippers.
13. Octopus, with one head and eight visible arms.
14. Five-armed starfish (sea star), viewed clearly from above.
15. Seahorse, with its curled tail and upright body visible.
16. Bengal tiger, with orange fur and clear black stripes.
```

## File and crop conventions

- Save the untouched generated square sheet as
  `data/images/source-sheets/habitat-quest-animals-batch-01.png`.
- Save the 16 individual square PNGs as
  `data/images/animals/{game-id}.png`, using the IDs in the table above.
- Crop each image by its exact grid position, not by detecting the animal.
  Calculate each cell boundary as `round(index * axis_size / 4)`. If rounding
  makes a crop one pixel wider than it is tall (or vice versa), pad the shorter
  side with the sheet's background color so every output remains square. Do not
  rescale the animal.
- Keep the full square crop. Do not crop tightly to the animal, since consistent
  framing and reusable assets matter across games.
- When these assets are integrated, point game data to the shared
  `data/images/animals/` files. Keep each game's habitat/name/clue data separate
  from this shared visual library.

## Later batches

Keep animal portraits on the same plain warm-ivory background and in the same
art direction as Batch 1. Generate habitat landscapes as separate images; do
not place animals in those scenes. Retain the 4-by-4 layout and cell-cropping
conventions for later batches.

## Habitat scene batch 1

The next sheet contains 16 standalone habitat illustrations: four variations
for each habitat used in Habitat Quest. Use these as separate scene assets.

| Cells | Habitat | File IDs |
|---|---|---|
| 1–4 | Grassland | `grassland-01` to `grassland-04` |
| 5–8 | Rainforest | `rainforest-01` to `rainforest-04` |
| 9–12 | Polar region | `polar-01` to `polar-04` |
| 13–16 | Ocean | `ocean-01` to `ocean-04` |

### Habitat scene prompt

```text
Create one high-resolution square 1:1 contact sheet containing exactly 16
standalone habitat landscape illustrations in a precise 4-column by 4-row grid.
The sheet must be square, with no outside margin. Every cell is one quarter of
the sheet's width and height. Each cell is a complete square scene that fills
its cell. Do not let any scene cross into another cell. Do not draw grid lines,
gutters, borders, or frames.

Match the first animal sheet's detailed, softly rendered, gently stylized
natural-history illustration look. Use warm natural light, soft painterly
texture, rich but believable colors, and a child-friendly storybook feel. Keep
all 16 scenes consistent in style and detail. These are habitat pictures by
themselves, not backgrounds for animal portraits.

Do not include animals, people, buildings, vehicles, text, labels, letters,
numbers, logos, badges, borders, dividers, or repeated compositions. No animal
silhouettes or tiny creatures. Do not combine cells or change the exact order.

Cell order, left to right and top to bottom:
1. Grassland: open golden savanna with tall grass and a few distant acacia trees.
2. Grassland: broad grassy plain with a small stream and reeds.
3. Grassland: rolling green meadow with wildflowers and a wide open sky.
4. Grassland: vast dry prairie with layered hills and scattered shrubs.
5. Rainforest: dense tropical rainforest with tall layered canopy.
6. Rainforest: lush stream and a small waterfall amid rich green foliage.
7. Rainforest: shaded forest floor with broad leaves, vines, and filtered light.
8. Rainforest: elevated view across a deep green canopy with morning mist.
9. Polar region: snowy tundra with distant mountains under a pale sky.
10. Polar region: wide sea ice with visible cracks and distant blue ice.
11. Polar region: glacier and frozen coastline beneath a clear cold sky.
12. Polar region: windswept snow plain with dark rocks and soft aurora light.
13. Ocean: bright shallow turquoise water with a visible sandy seabed.
14. Ocean: deep open blue water with shafts of sunlight from above.
15. Ocean: dramatic rocky coast with waves and a distant horizon.
16. Ocean: underwater kelp forest with sunbeams and a blue-green distance.
```

Save the original sheet as
`data/images/source-sheets/habitat-scenes-batch-01.png`. Crop each cell using
the conventions above and save it as
`data/images/habitats/{habitat}-{variant}.png`, for example
`data/images/habitats/rainforest-01.png`.
