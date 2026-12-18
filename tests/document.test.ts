/// <reference types="mocha" />
import "mocha/mocha.js";
import { assert } from "chai";
import { getMochaConfig } from "@webwriter/build/test";
import { blockOf, cleanup, data, frame, holder, mount, topBar, until } from "./helpers";

mocha.setup(getMochaConfig());

describe("<ww-graph> document", function () {
  this.timeout(30000);
  afterEach(cleanup);

  describe("data", function () {
    it("reads the block into graph, animation and access", async function () {
      const el = await mount();
      await until(() => el.graph.nodes.length === 3, "graph from block");
      assert.equal(el.graph.links.length, 2, "links");
      assert.equal(el.access.algorithm.executable.length, 3, "access from block");
      assert.isTrue(!("permissions" in el) || el.permissions === undefined, "no public permissions member");
    });

    it("writes the block on add-node and keeps slot=data and the format", async function () {
      const el = await mount();
      await until(() => el.graph.nodes.length === 3, "graph");
      el.dispatchEvent(new CustomEvent("add-node"));
      const parsed = await until(() => { const v = JSON.parse(blockOf(el).textContent!); return v.graph.nodes.length === 4 && v; }, "block write");
      assert.equal(Object.keys(parsed).sort().join(), "animation,graph,permissions", "keys " + Object.keys(parsed));
      assert.isTrue(blockOf(el).slot === "data" && el.querySelectorAll("script").length === 1, "one data block with slot=data");
      assert.isTrue(parsed.graph.nodes.every((n: any) => Object.keys(n).sort().join() === "id,name"), "node shape");
    });

    it("writes a permission change and reads one outside change of the block back", async function () {
      const el = await mount();
      await until(() => el.graph.nodes.length === 3, "graph");
      el.shadowRoot.querySelector("options-component").dispatchEvent(new CustomEvent("permission-change", { bubbles: true, composed: true, detail: { group: "general", id: "playbackRate", value: false } }));
      await until(() => JSON.parse(blockOf(el).textContent!).permissions.general.playbackRate === false, "permission written");
      const next = { ...JSON.parse(blockOf(el).textContent!), graph: { nodes: [{ id: 0, name: "Z" }], links: [] } };
      blockOf(el).textContent = JSON.stringify(next);
      await until(() => el.graph.nodes.length === 1 && el.graph.nodes[0].name === "Z", "outside change read");
    });

    it("renders the defaults of a pristine widget and creates the block on its first change", async function () {
      const root = holder();
      root.innerHTML = `<ww-graph></ww-graph>`;
      const el = root.firstElementChild as any;
      await until(() => el.shadowRoot && el.shadowRoot.querySelector("display-graph"), "render");
      await frame(); await frame();
      assert.isTrue(el.graph.nodes.length === 0 && el.access.edit.enabled === true, "defaults");
      assert.isTrue(el.mode === "edit" && el.algorithm === "bfs", `Edit tab and bfs: ${el.mode} ${el.algorithm}`);
      el.dispatchEvent(new CustomEvent("add-node"));
      await until(() => blockOf(el) && JSON.parse(blockOf(el).textContent!).graph.nodes.length === 1, "first write creates the block");
      assert.equal(blockOf(el).slot, "data");
    });

    it("ignores a block that is not valid JSON and does not overwrite it while idle", async function () {
      const root = holder();
      root.innerHTML = `<ww-graph><script type="application/json" slot="data">{broken</script></ww-graph>`;
      const el = root.firstElementChild as any;
      await until(() => el.shadowRoot && el.shadowRoot.querySelector("display-graph"), "render");
      await frame(); await frame();
      assert.equal(blockOf(el).textContent, "{broken", "block untouched");
    });

    it("reads the JSON attributes of version 1 while there is no block and writes them into one", async function () {
      const permissions = { ...data.permissions, edit: { ...data.permissions.edit, enabled: false } };
      const animation = [{ type: "node", data: { names: [0], colors: ["#22c55e"] } }];
      const attribute = (value: unknown) => JSON.stringify(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
      const root = holder();
      root.innerHTML = `<ww-graph animation="${attribute(animation)}" permissions="${attribute(permissions)}" graph="${attribute(data.graph)}"></ww-graph>`;
      const el = root.firstElementChild as any;
      await until(() => el.shadowRoot && el.shadowRoot.querySelector("display-graph"), "render");
      assert.equal(el.graph.nodes.length, 3, "graph from the attribute");
      assert.equal(el.animation.length, 1, "animation from the attribute");
      assert.isFalse(el.access.edit.enabled, "permissions from the attribute");
      const parsed = await until(() => blockOf(el) && JSON.parse(blockOf(el).textContent!), "block written");
      assert.equal(parsed.graph.nodes.length, 3, "graph in the block");
      assert.isTrue(el.hasAttribute("graph"), "authored attributes kept");
    });

    it("prefers the block to version 1 attributes", async function () {
      const el = await mount(`graph='${JSON.stringify({ nodes: [{ id: 0, name: "Old" }], links: [] })}'`);
      await until(() => el.graph.nodes.length === 3, "graph from the block");
      await frame(); await frame();
      assert.equal(el.graph.nodes.length, 3, "attribute ignored");
    });

    it("fills the permission groups and keys that the block leaves out with the defaults", async function () {
      const el = await mount("", { graph: data.graph, permissions: { algorithm: { executable: ["dfs"] }, general: { play: false } } });
      assert.isTrue(el.access.edit.enabled && el.access.animation.editStep && el.access.algorithm.enabled, "left out groups and keys allowed");
      assert.deepEqual(el.access.algorithm.executable, ["dfs"], "given key kept");
      assert.isFalse(el.access.general.play, "given value kept");
      assert.equal(el.algorithm, "dfs", "algorithm among the executable ones");
    });

    it("treats executable algorithms that are not a list as all of them, like the algorithm bar", async function () {
      const el = await mount("", { ...data, permissions: { ...data.permissions, algorithm: { enabled: true, executable: null } } });
      await until(() => el.getAttribute("algorithm") === "bfs", "first algorithm");
      cleanup();
      const authored = await mount('algorithm="dijkstra"', { ...data, permissions: { ...data.permissions, algorithm: { enabled: true, executable: null } } });
      await frame(); await frame();
      assert.equal(authored.algorithm, "dijkstra", "authored algorithm kept");
    });
  });

  describe("state that follows the block", function () {
    const readOnly = { ...data.permissions, edit: { ...data.permissions.edit, enabled: false }, algorithm: { enabled: true, executable: ["dijkstra"] }, animation: { ...data.permissions.animation, enabled: false } };

    it("opens the allowed tab and selects an allowed algorithm and existing nodes when the block arrives after the first render", async function () {
      const root = holder();
      root.innerHTML = `<ww-graph style="width:700px"></ww-graph>`;
      const el = root.firstElementChild as any;
      await until(() => el.shadowRoot && el.shadowRoot.querySelector("display-graph"), "render");
      await frame();
      const block = document.createElement("script");
      block.type = "application/json";
      block.slot = "data";
      block.textContent = JSON.stringify({ ...data, permissions: readOnly });
      el.append(block);
      await until(() => el.mode === "algorithm", "Algorithm tab");
      await until(() => el.getAttribute("algorithm") === "dijkstra", "allowed algorithm");
      assert.isTrue(el.startNode === 0 && el.targetNode === 1, `start and target node ${el.startNode} ${el.targetNode}`);
      await until(() => /Execute/.test(topBar(el).shadowRoot.textContent), "Execute button");
      assert.notMatch(topBar(el).shadowRoot.textContent, /Add node/, "no edit buttons");
    });

    it("keeps an authored algorithm that is allowed and picks an allowed one without the attribute", async function () {
      const authored = await mount('algorithm="dijkstra"');
      assert.equal(authored.algorithm, "dijkstra", "authored algorithm kept");
      cleanup();
      const el = await mount("", { ...data, permissions: readOnly });
      await until(() => el.getAttribute("algorithm") === "dijkstra", "first executable algorithm");
      assert.equal(el.mode, "algorithm", "first allowed tab");
    });

    it("runs Dijkstra in the read-only setup of the Dijkstra snippet, which stores no steps", async function () {
      const el = await mount('algorithm="dijkstra" startnode="0"', { graph: data.graph, permissions: readOnly });
      await until(() => el.mode === "algorithm", "Algorithm tab");
      el.executeAlgorithm();
      await until(() => el.animation.length > 0, "Dijkstra's steps");
      assert.deepEqual(el.animation[0], { type: "subtext", data: { nodes: [0], texts: ["0"] } }, "distance of the start node first");
      el.stopAlgorithm();
    });

    it("leaves a tab that an outside change of the block hides", async function () {
      const el = await mount();
      await until(() => el.mode === "edit", "Edit tab");
      el.dispatchEvent(new CustomEvent("add-edge"));
      await until(() => el.addingEdge, "edge mode");
      const steps = [{ type: "node", data: { names: [1], colors: ["#22c55e"] } }];
      const permissions = { ...data.permissions, edit: { ...data.permissions.edit, enabled: false }, algorithm: { ...data.permissions.algorithm, enabled: false }, animation: { ...data.permissions.animation, enabled: false } };
      blockOf(el).textContent = JSON.stringify({ ...data, animation: steps, permissions });
      await until(() => el.mode === null, "no tab");
      assert.isFalse(el.addingEdge, "edge mode ended");
      await until(() => /Play/.test(topBar(el).shadowRoot.textContent), "Play button");
      assert.notMatch(topBar(el).shadowRoot.textContent, /Add node/, "no edit buttons");
    });

    it("moves the start and target node off nodes that an outside change removes", async function () {
      const el = await mount('startnode="2" targetnode="1"');
      await until(() => el.startNode === 2 && el.targetNode === 1, "authored nodes");
      blockOf(el).textContent = JSON.stringify({ ...data, graph: { nodes: [{ id: 0, name: "A" }, { id: 1, name: "B" }], links: [{ source: 0, target: 1, weight: 1 }] } });
      await until(() => el.startNode === 0, "start node moved to the first node");
      assert.equal(el.targetNode, 1, "existing target node kept");
    });
  });

  describe("permissions", function () {
    it("hides the dialog for readers and shows it in edit mode", async function () {
      const el = await mount();
      const dialog = () => el.shadowRoot.querySelector("sl-dialog");
      assert.isTrue(dialog() && getComputedStyle(dialog()).display === "none", "hidden in read mode");
      el.setAttribute("contenteditable", ""); document.designMode = "on";
      await until(() => getComputedStyle(dialog()).display !== "none", "visible in edit mode");
      el.configurePermissions();
      await until(() => dialog().open === true, "dialog opens through the action");
      document.designMode = "off"; el.removeAttribute("contenteditable");
      await until(() => getComputedStyle(dialog()).display === "none", "hidden again");
    });
  });

  describe("localize", function () {
    it("selects the catalog for the widget and its components by lang", async function () {
      const el = await mount('lang="de"');
      await until(() => /Hinzuf/i.test(topBar(el).shadowRoot.textContent) || /Knoten/i.test(topBar(el).shadowRoot.textContent), "German top bar");
      assert.notMatch(topBar(el).shadowRoot.textContent, /Add node/, "English text gone");
      el.setAttribute("lang", "en");
      await until(() => /Add node/.test(topBar(el).shadowRoot.textContent), "back to English");
      el.setAttribute("lang", "fr");
      await until(() => !/Add node/.test(topBar(el).shadowRoot.textContent), "French");
    });

    it("lets the action label follow the language", async function () {
      const el = await mount('lang="de"');
      await until(() => el.options.configurePermissions.label === "Graphberechtigungen konfigurieren", "German action label");
      el.setAttribute("lang", "en");
      await until(() => el.options.configurePermissions.label === "Configure graph permissions", "English action label");
    });

    it("does not write lang onto the widget and applies an inherited language", async function () {
      const root = holder();
      root.innerHTML = `<div lang="de"><ww-graph><script type="application/json" slot="data">${JSON.stringify(data)}</script></ww-graph></div>`;
      const el = root.querySelector("ww-graph") as any;
      await until(() => el.shadowRoot && el.shadowRoot.querySelector("top-bar"), "render");
      assert.isFalse(el.hasAttribute("lang"), "no lang attribute added");
      await until(() => !/Add node/.test(topBar(el).shadowRoot.textContent), "inherited German");
    });
  });
});

mocha.run();
