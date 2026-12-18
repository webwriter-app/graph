<!-- webwriter:metadata:start -->
# Graph (`@webwriter/graph@2.3.0`)
[License: MIT](LICENSE) · Version 2.3.0 · `npm install @webwriter/graph`

Visualize graphs, simulate common graph algorithms (Kruskal, Dijkstra, BFS, DFS, etc.), and record your own graph animations.
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
Use `<ww-graph>` to teach graph theory with an undirected, weighted graph: as a figure, as a sandbox, for an algorithm that readers run step by step, or for an animation you recorded, such as the steps of Kruskal's algorithm. The data block's `permissions` decide which of these readers get.

### Typical setups
"Tabs off" means `edit.enabled`, `algorithm.enabled` and `animation.enabled` false.
- Reader runs an algorithm: of the tabs only `algorithm.enabled` true, `general.play` true (Play is the Execute button), `executable` limited to the algorithms that matter, and the attributes `algorithm`, `startnode` and, for `bfs` and `dfs`, `targetnode`. Readers press Execute and can pick another start or target node; with one id in `executable` the algorithm is locked. See the Dijkstra example.
- Recorded walkthrough: the steps in `animation`, tabs off and `general.play` true. Readers get only Play, plus the speed button while `general.playbackRate` is true.
- Static figure: tabs off and `general.play` false, as in the Kruskal example.
- Sandbox: everything allowed, as in the People example, or `permissions` left out.

### Algorithms
`bfs` and `dfs` walk from the start node until they reach the target node: visited nodes turn yellow, the target green. `dijkstra` takes the nodes in order of distance, coloring each one and the edges it checks green, and writes each node's distance from the start node under its name as it finds it, lowering it when a shorter path turns up. `spanTree` colors the edges of a minimum spanning tree, found with Borůvka's algorithm. `cycle` searches from each node in turn and colors every cycle back to it green. `coloring` tries colorings one after another until neighbors differ, with as few colors as possible, so its animation grows quickly with the graph. An algorithm runs on the graph as the reader sees it, and its steps replace the stored animation. To record a walkthrough, run an algorithm in the editor and adjust its steps in the Animation tab, or write the steps yourself.

### Limitations
No directed edges, no fixed positions, no hidden weights, no way to lock the start or target node, and no answer checking: the widget demonstrates and explores, it does not grade.

### Version 1 documents
Version 1 stored the data in the JSON attributes `graph`, `animation` and `permissions`. The widget still reads them while it has no data block, then writes one. Do not write these attributes in new content.
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script and a stylesheet. From a CDN:

```html
<link href="https://cdn.jsdelivr.net/npm/@webwriter/graph/dist/widgets/ww-graph.css" rel="stylesheet">
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/graph/dist/widgets/ww-graph.js"></script>
<ww-graph></ww-graph>
```

With a bundler, run `npm install @webwriter/graph` and import `@webwriter/graph/widgets/ww-graph.js`.

## `WwGraph` (`<ww-graph>`)

An undirected, weighted graph for graph theory. Readers edit it, run an algorithm on it step by step (BFS, DFS, Dijkstra, minimum spanning tree, cycle detection, coloring), or play an animation the author recorded. Its content is the data block: the graph, the animation, and the permissions that decide which of these readers get. The nodes are laid out automatically. The attributes `algorithm`, `startnode` and `targetnode` preselect the Algorithm tab.

A `table` (edge list or square adjacency matrix), DOT (`.gv`, `.dot`) and CSV (edge list or adjacency matrix) convert to a graph, without directions; the graph converts to an adjacency-matrix `table`, DOT or a CSV edge list. These formats carry names, links and weights only.

| Name (Attribute Name) | Type | Description | Default |
| :-- | :-- | :-- | :-- |
| `algorithm` | `"bfs" \| "dfs" \| "dijkstra" \| "spanTree" \| "cycle" \| "coloring" \| null` | The algorithm that the Algorithm tab preselects and Execute runs: `bfs`, `dfs`, `dijkstra`, `spanTree` (minimum spanning tree), `cycle` or `coloring`. When it is missing or not in `permissions.algorithm.executable`, the widget sets the first executable one in this order. | `null` |
| `startnode` | `number \| null` | Id (from `graph.nodes`) of the node where `bfs`, `dfs` and `dijkstra` start. When it is missing or not in the graph, the widget sets the first node. Readers can pick another in the Algorithm tab. | `null` |
| `targetnode` | `number \| null` | Id of the node at which `bfs` and `dfs` stop; the other algorithms ignore it. When it is missing or not in the graph, the widget sets the second node. | `null` |

**Data block:** The graph, the recorded animation and the permissions.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/graph@2/schemas/graph.schema.json",
  "title": "Graph",
  "description": "Everything a <ww-graph> shows: the graph, the recorded animation and the permissions. Each key is optional: a missing one is an empty graph, no animation or everything allowed. The widget writes the block back in its own form: nodes and links keep only the keys below, and the permissions get every group and key.",
  "type": "object",
  "properties": {
    "graph": {
      "description": "The undirected, weighted graph. The nodes are laid out automatically; positions are not stored.",
      "type": "object",
      "required": [
        "nodes",
        "links"
      ],
      "properties": {
        "nodes": {
          "description": "The nodes. The first one is the default start node of an algorithm, the second the default target node.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/node"
          }
        },
        "links": {
          "description": "The edges. Give each pair of nodes at most one link.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/link"
          }
        }
      },
      "examples": [
        {
          "nodes": [
            {
              "id": 0,
              "name": "A"
            },
            {
              "id": 1,
              "name": "B"
            },
            {
              "id": 2,
              "name": "C"
            }
          ],
          "links": [
            {
              "source": 0,
              "target": 1,
              "weight": 4
            },
            {
              "source": 1,
              "target": 2,
              "weight": 2
            }
          ]
        }
      ]
    },
    "animation": {
      "description": "The recorded animation: steps that Play runs one after another, 2 seconds each at speed 1x. A step does one kind of thing (color nodes, color edges, write texts or reset), so a node and the edge that reached it take two steps in a row; one step can color several nodes or several edges. What a step colors or writes stays until a reset step clears it; every Play starts from a plain graph, and the last step's state stays shown at the end. Running an algorithm replaces the steps. All numbers in steps are node ids from graph.nodes.",
      "type": "array",
      "items": {
        "oneOf": [
          {
            "$ref": "#/$defs/nodeStep"
          },
          {
            "$ref": "#/$defs/linkStep"
          },
          {
            "$ref": "#/$defs/subtextStep"
          },
          {
            "$ref": "#/$defs/resetStep"
          }
        ]
      },
      "examples": [
        [
          {
            "type": "node",
            "data": {
              "names": [
                0
              ],
              "colors": [
                "#22c55e"
              ]
            }
          },
          {
            "type": "link",
            "data": {
              "links": [
                {
                  "source": 0,
                  "target": 1
                }
              ],
              "colors": [
                "#22c55e"
              ]
            }
          },
          {
            "type": "subtext",
            "data": {
              "nodes": [
                1
              ],
              "texts": [
                "d=4"
              ]
            }
          },
          {
            "type": "reset",
            "data": {
              "nodes": true,
              "links": true,
              "subtexts": true
            }
          }
        ]
      ]
    },
    "permissions": {
      "description": "Which tabs and actions the widget offers, also in the editor; authors change them in the \"Configure graph permissions\" dialog. Groups and keys left out are allowed (true, every algorithm), and the widget then writes the complete object back on load. The widget opens the first shown tab in the order Edit, Algorithm, Animation.",
      "type": "object",
      "properties": {
        "general": {
          "description": "Playback, outside the Edit tab.",
          "type": "object",
          "properties": {
            "play": {
              "description": "Show the Play button, which is the Execute button in the Algorithm tab. Without it nothing can be played or executed.",
              "type": "boolean",
              "default": true
            },
            "playbackRate": {
              "description": "Show the button that cycles the speed (0.5x, 1x, 1.5x, 2x) next to Play; only with play true.",
              "type": "boolean",
              "default": true
            }
          }
        },
        "edit": {
          "description": "The Edit tab, the only place where readers change the graph: with enabled false the graph is locked, and the tab's other keys have no effect. Readers can still drag nodes, but positions are not stored.",
          "type": "object",
          "properties": {
            "enabled": {
              "description": "Show the Edit tab.",
              "type": "boolean",
              "default": true
            },
            "addNode": {
              "description": "Show the Add node button.",
              "type": "boolean",
              "default": true
            },
            "addEdge": {
              "description": "Show the Add edge button.",
              "type": "boolean",
              "default": true
            },
            "editNode": {
              "description": "Let readers rename the selected node.",
              "type": "boolean",
              "default": true
            },
            "editEdge": {
              "description": "Let readers change the weight of the selected edge.",
              "type": "boolean",
              "default": true
            },
            "delNode": {
              "description": "Let readers delete the selected node.",
              "type": "boolean",
              "default": true
            },
            "delEdge": {
              "description": "Let readers delete the selected edge.",
              "type": "boolean",
              "default": true
            }
          }
        },
        "algorithm": {
          "description": "The Algorithm tab, where readers pick an algorithm, a start node and, for bfs and dfs, a target node, then press Execute.",
          "type": "object",
          "properties": {
            "enabled": {
              "description": "Show the Algorithm tab.",
              "type": "boolean",
              "default": true
            },
            "executable": {
              "description": "The algorithms readers can choose, in any order; with one, the choice is locked. null allows all of them. The algorithm attribute should name one of them, or the widget picks the first executable one in the order bfs, dfs, dijkstra, spanTree, cycle, coloring.",
              "type": [
                "array",
                "null"
              ],
              "items": {
                "enum": [
                  "bfs",
                  "dfs",
                  "dijkstra",
                  "spanTree",
                  "cycle",
                  "coloring"
                ]
              },
              "default": [
                "bfs",
                "dfs",
                "dijkstra",
                "spanTree",
                "cycle",
                "coloring"
              ],
              "examples": [
                [
                  "dijkstra"
                ]
              ]
            }
          }
        },
        "animation": {
          "description": "The Animation tab, where steps are added, edited and deleted. Its other keys have no effect while enabled is false.",
          "type": "object",
          "properties": {
            "enabled": {
              "description": "Show the Animation tab.",
              "type": "boolean",
              "default": true
            },
            "editStep": {
              "description": "Let readers add steps and change the selected step.",
              "type": "boolean",
              "default": true
            },
            "delStep": {
              "description": "Let readers delete the selected step.",
              "type": "boolean",
              "default": true
            }
          }
        }
      }
    }
  },
  "$defs": {
    "node": {
      "description": "A node, drawn as a 64 px circle with its name.",
      "type": "object",
      "required": [
        "id",
        "name"
      ],
      "properties": {
        "id": {
          "description": "Unique node id. Links, animation steps and the startnode and targetnode attributes refer to it.",
          "type": "integer",
          "minimum": 0
        },
        "name": {
          "description": "The label, written on one line inside the circle. About 6 characters fit; longer names run past its edge, so abbreviate them.",
          "type": "string",
          "examples": [
            "Ana",
            "A"
          ]
        }
      }
    },
    "link": {
      "description": "An edge without direction between two different nodes.",
      "type": "object",
      "required": [
        "source",
        "target",
        "weight"
      ],
      "properties": {
        "source": {
          "description": "Id of one end node, from graph.nodes.",
          "type": "integer",
          "minimum": 0
        },
        "target": {
          "description": "Id of the other end node; the order of the two ends does not matter.",
          "type": "integer",
          "minimum": 0
        },
        "weight": {
          "description": "Shown as a bare number on the edge and used by dijkstra and spanTree. Give units in the text around the widget; use 1 when weights do not matter.",
          "type": "number",
          "minimum": 0
        }
      }
    },
    "color": {
      "description": "A CSS color. The color picker offers #131316, #ef4444, #f97316, #eab308, #84cc16, #22c55e, #06b6d4, #3b82f6, #8b5cf6 and #ec4899; the algorithms color with green #22c55e and yellow #eab308.",
      "type": "string",
      "examples": [
        "#22c55e"
      ]
    },
    "nodeStep": {
      "description": "Colors nodes.",
      "type": "object",
      "required": [
        "type",
        "data"
      ],
      "properties": {
        "type": {
          "description": "Step type.",
          "const": "node"
        },
        "data": {
          "description": "The nodes and their colors, matched by position.",
          "type": "object",
          "required": [
            "names",
            "colors"
          ],
          "properties": {
            "names": {
              "description": "Ids of the nodes to color (node ids, despite the key's name).",
              "type": "array",
              "items": {
                "type": "integer"
              }
            },
            "colors": {
              "description": "One color per id in names.",
              "type": "array",
              "items": {
                "$ref": "#/$defs/color"
              }
            }
          }
        }
      }
    },
    "linkStep": {
      "description": "Colors edges.",
      "type": "object",
      "required": [
        "type",
        "data"
      ],
      "properties": {
        "type": {
          "description": "Step type.",
          "const": "link"
        },
        "data": {
          "description": "The edges and their colors, matched by position.",
          "type": "object",
          "required": [
            "links",
            "colors"
          ],
          "properties": {
            "links": {
              "description": "The edges to color, by their end node ids in either order.",
              "type": "array",
              "items": {
                "type": "object",
                "required": [
                  "source",
                  "target"
                ],
                "properties": {
                  "source": {
                    "description": "Id of one end node.",
                    "type": "integer"
                  },
                  "target": {
                    "description": "Id of the other end node.",
                    "type": "integer"
                  }
                }
              }
            },
            "colors": {
              "description": "One color per edge in links.",
              "type": "array",
              "items": {
                "$ref": "#/$defs/color"
              }
            }
          }
        }
      }
    },
    "subtextStep": {
      "description": "Writes a short text under node names, such as a distance.",
      "type": "object",
      "required": [
        "type",
        "data"
      ],
      "properties": {
        "type": {
          "description": "Step type.",
          "const": "subtext"
        },
        "data": {
          "description": "The nodes and their texts, matched by position.",
          "type": "object",
          "required": [
            "nodes",
            "texts"
          ],
          "properties": {
            "nodes": {
              "description": "Ids of the nodes.",
              "type": "array",
              "items": {
                "type": "integer"
              }
            },
            "texts": {
              "description": "One text per id in nodes, on one line under the name; as with names, about 6 characters fit. An empty text removes the node's text.",
              "type": "array",
              "items": {
                "type": "string"
              },
              "examples": [
                [
                  "d=4"
                ]
              ]
            }
          }
        }
      }
    },
    "resetStep": {
      "description": "Clears what earlier steps colored or wrote.",
      "type": "object",
      "required": [
        "type"
      ],
      "properties": {
        "type": {
          "description": "Step type.",
          "const": "reset"
        },
        "data": {
          "description": "The parts to clear; a part that is left out or false stays.",
          "type": "object",
          "properties": {
            "nodes": {
              "description": "Clear the node colors.",
              "type": "boolean"
            },
            "links": {
              "description": "Clear the edge colors.",
              "type": "boolean"
            },
            "subtexts": {
              "description": "Clear the texts under the names.",
              "type": "boolean"
            }
          }
        }
      }
    }
  }
}
```

</details>

**Signals:**
- `nodeCount` (number): The number of nodes; it follows every change of the graph, readers' edits included.
- `edges` (table): The edges as a table with the columns `source` and `target` (node names) and `weight`, one row per link in the order of `graph.links`.

**Properties:**
- `access`: The data block's `permissions`, with the groups and keys it leaves out filled in as allowed.
- `animation`: The data block's `animation` steps. Running an algorithm replaces them.
- `graph`: The data block's `graph`. Nodes and links keep only the keys that the schema describes.

**CSS parts:**
- `graph`: The area that holds the graph.
- `node`: A node of the graph.

**Methods:**
- `configurePermissions()`: Opens the dialog in which authors set the permissions (the editor action "Configure graph permissions").
- `animateStep(step)`: Applies a single animation step to the graph immediately.
- `resetGraph()`: Lays the nodes out again from scratch.
- `executeAlgorithm()`: Runs the selected algorithm (`algorithm`, `startnode`, `targetnode`) on the graph and plays its steps, which replace `animation`. A paused animation resumes instead.
- `startAnimation()`: Plays `animation` from the first step after clearing all colors, or resumes it when paused. A step lasts 2 seconds at playback rate 1.

**Other methods:** `importDot([file])`, `importCsv([file])`, `exportDot()`, `exportCsv()`

**Editing config:** `label: Graph`

## Examples
Markup from the package's snippets: the most complete example of each widget variant, and one from each snippet. `…` marks a data URL shortened to its media type. Copy the structure and attribute encoding, then replace the content.

<details>
<summary>People: <code>&lt;ww-graph&gt;</code></summary>

```html
<ww-graph algorithm="bfs" startnode="0" targetnode="1"><script type="application/json" slot="data">{"animation":[],"permissions":{"general":{"play":true,"playbackRate":true},"edit":{"enabled":true,"addNode":true,"addEdge":true,"editNode":true,"editEdge":true,"delNode":true,"delEdge":true},"algorithm":{"enabled":true,"executable":["bfs","dfs","dijkstra","spanTree","cycle","coloring"]},"animation":{"enabled":true,"editStep":true,"delStep":true}},"graph":{"nodes":[{"id":0,"name":"Ana"},{"id":1,"name":"Bob"},{"id":2,"name":"Chen"},{"id":3,"name":"Ethan"},{"id":4,"name":"Frank"},{"id":5,"name":"George"},{"id":6,"name":"Hanes"},{"id":7,"name":"Ina"}],"links":[{"source":7,"target":1,"weight":3},{"source":2,"target":1,"weight":2},{"source":0,"target":2,"weight":1},{"source":0,"target":4,"weight":1},{"source":2,"target":4,"weight":4},{"source":6,"target":4,"weight":4},{"source":6,"target":5,"weight":2},{"source":0,"target":3,"weight":1}]}}</script></ww-graph>
```

</details>

<details>
<summary>Dijkstra: <code>&lt;ww-graph&gt;</code></summary>

```html
<ww-graph algorithm="dijkstra" startnode="0" style="margin-top: 8px;"><script type="application/json" slot="data">{"permissions":{"general":{"play":true,"playbackRate":true},"edit":{"enabled":false,"addNode":true,"addEdge":true,"editNode":true,"editEdge":true,"delNode":true,"delEdge":true},"algorithm":{"enabled":true,"executable":["dijkstra"]},"animation":{"enabled":false,"editStep":true,"delStep":true}},"graph":{"nodes":[{"id":0,"name":"Ana"},{"id":1,"name":"Bob"},{"id":2,"name":"Chen"},{"id":3,"name":"Ethan"},{"id":4,"name":"Frank"},{"id":5,"name":"George"},{"id":6,"name":"Hanes"},{"id":7,"name":"Ina"}],"links":[{"source":7,"target":1,"weight":3},{"source":2,"target":1,"weight":2},{"source":0,"target":2,"weight":1},{"source":0,"target":4,"weight":1},{"source":2,"target":4,"weight":4},{"source":6,"target":4,"weight":4},{"source":6,"target":5,"weight":2},{"source":0,"target":3,"weight":1}]}}</script></ww-graph>
```

</details>

<details>
<summary>Kruskal: <code>&lt;ww-graph&gt;</code></summary>

```html
<ww-graph style="margin: 8px 0"><script type="application/json" slot="data">{"permissions":{"general":{"play":false,"playbackRate":true},"edit":{"enabled":false,"addNode":true,"addEdge":true,"editNode":true,"editEdge":true,"delNode":true,"delEdge":true},"algorithm":{"enabled":false,"executable":["bfs","dfs","dijkstra","spanTree","cycle","coloring"]},"animation":{"enabled":false,"editStep":true,"delStep":true}},"graph":{"nodes":[{"id":0,"name":"Ana"},{"id":2,"name":"Chen"},{"id":3,"name":"Ethan"},{"id":4,"name":"Frank"},{"id":6,"name":"Hanes"},{"id":7,"name":"Ina"}],"links":[{"source":0,"target":2,"weight":1},{"source":0,"target":4,"weight":1},{"source":2,"target":4,"weight":4},{"source":6,"target":4,"weight":4},{"source":0,"target":3,"weight":1},{"source":7,"target":6,"weight":1}]}}</script></ww-graph>
```

</details>

## Snippets
Examples and templates that WebWriter inserts as they are: People (`@webwriter/graph/snippets/people.html`), Dijkstra (`@webwriter/graph/snippets/dijkstra.html`), Kruskal (`@webwriter/graph/snippets/kruskal.html`).

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Signals are values a widget publishes; a widget with an id publishes them as `#id[signal]`, which another widget's effect attribute reads. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@2.0.0*
