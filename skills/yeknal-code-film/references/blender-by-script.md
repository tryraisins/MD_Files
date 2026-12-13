# Blender by script

For a character, costume or prop that three.js primitives cannot carry, let the agent build it in Blender with no window open: write a Python script, run it, render a sheet, look at the sheet, fix it, and export one GLB for the film to load. The model is a file, so a new costume is a rewrite measured in seconds, and every version can be diffed.

```bash
blender -b --factory-startup -P costume.py
```

`-b` runs without the interface and `--factory-startup` ignores the user's preferences and add-ons, so the run is the same on every machine.

## Brief for an asset

- **Same units and pivots** as the base model (for example `mascot.glb`), and authored on its rest pose.
- **Parts as pure helpers.** A movable part gets a function with one or two numbers, such as `setScarf(swing, lift)` or `setMegaphone(raise)`, where 0 and 1 are named poses and nothing depends on the previous call. The film drives these from `renderAt(t)`, so the asset obeys the same no-state rule as everything else.
- **Collisions checked by number**, not by eye: "the megaphone never intersects the face at any value of `raise`". Sample the range and test with an overlap check (below).
- **Materials described in numbers**: base colour as hex, roughness, sheen for wool and knit.
- **A sheet**: front, three-quarter, side and back, each movable part at 0 and 1, and the expressions the film uses. Judge it at phone size, because that is where it will be watched.
- **At most two fix rounds** on the sheet. If it still does not read after two, the brief is wrong, not the mesh.

## Collision check sketch

```python
import bpy, bmesh
from mathutils.bvhtree import BVHTree

def world_tree(name):
    obj = bpy.data.objects[name]
    bm = bmesh.new()
    bm.from_object(obj, bpy.context.evaluated_depsgraph_get())   # with modifiers and pose
    bm.transform(obj.matrix_world)                                 # compare in world space
    tree = BVHTree.FromBMesh(bm)
    bm.free()
    return tree

def overlaps(a_name, b_name):
    return len(world_tree(a_name).overlap(world_tree(b_name)))

for i in range(11):                       # sample the pose range 0.0 to 1.0
    set_megaphone(i / 10)                 # your pure helper
    bpy.context.view_layer.update()
    hits = overlaps("Megaphone", "Face")
    print(f"raise {i / 10:.1f}: {hits} overlapping triangle pairs")
```

Zero pairs at every sample is the pass. Report the numbers, not "no clipping".

## Export

```python
bpy.ops.export_scene.gltf(filepath="costume.glb", export_format="GLB", use_selection=True)
```

Load it with three.js `GLTFLoader` before setting `window.__ready`. Export the helpers alongside it as a small ES module that poses the loaded nodes, so the film and the sheet use the same code.

## Optional tools

| Tool | Use | Notes |
| --- | --- | --- |
| [mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | Claude drives a live Blender scene through MCP, for when you would rather watch than script | GPL-3.0. Sends a minimal anonymous usage record by default; set `DISABLE_TELEMETRY=true` in its MCP config to turn that off. Prompts and scene data are collected only after you opt in |
| [blender-skills](https://github.com/EL4CTEO/blender-skills) | Agent skills for Blender 5.2 LTS and 5.3 scripting | MIT |

Scripted runs need neither. Do not install downloaded "skill" bundles that are distributed outside a public repository, because the code cannot be reviewed before it runs.
