# Hatcher

The model on this site is an artistic adaptation of the [Smithsonian National Museum of Natural History scan of Triceratops horridus, USNM PAL500000](https://3d.si.edu/object/3d/d8c623be-4ebc-11ea-b77f-2e728ce88125). The Smithsonian released this scan under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The starting mesh was [Hattori3D’s STL conversion of the Smithsonian scan](https://hattori3d.com/models/dinosaurs-fossils/triceratops-skeleton/).

The original mount lies on its side. For this standing pose, the skeletal groups were separated, the neck, skull, horns, spine and tail were reshaped, and limbs were mirrored and repositioned at the joints. The pose and metal finish take visual inspiration from [Melbourne Museum’s Horridus](https://collections.museumsvictoria.com.au/specimens/2491830). This illustration is an interpretation of the fossils, with no museum endorsement implied.

The file `hatcher.bin` stores the adapted geometry, normals and baked ambient occlusion. The WebGL renderer in `trike.js` handles the lights, theme colour and rotation. The first frame is also stored as `hatcher.webp` for initial display while the mesh loads.
