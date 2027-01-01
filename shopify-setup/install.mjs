// Installs AGENDES on a Shopify store: logo, 44 products, 6 collections, 6 pages, 2 menus, theme (never published).
//   node shopify-setup/install.mjs --store my-store.myshopify.com
// Uses the Shopify CLI (approve in the browser). Can be run again: what already exists is left as it is.
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { execFile, execSync, spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), VERSION = "2026-04", THEME = "AGENDES 1.0.0";
const MEDIA = "https://raw.githubusercontent.com/hydrowellbico-code/agende-demo/main/public"; // public/img on GitHub
const SCOPES = "read_products,write_products,read_files,write_files,read_themes,write_themes,read_content,write_content,read_online_store_navigation,write_online_store_navigation,read_online_store_pages,write_online_store_pages,read_publications,write_publications";
const store = process.argv[process.argv.indexOf("--store") + 1];
if (!process.argv.includes("--store") || !/^[a-z0-9-]+\.myshopify\.com$/.test(store)) { console.error("Usage : node shopify-setup/install.mjs --store ma-boutique.myshopify.com"); process.exit(1); }

const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const local = (html) => html.replaceAll("/agende-demo/", "/");
const catalog = read("src/data/catalog.json"), content = read("src/data/pages.json");
const collections = catalog.collections.map((c) => ({ ...c, handle: c.handle === "all-products" ? "agendes-shop-all" : c.handle }));
const sets = new Set(catalog.collections.find((c) => c.handle === "bundles").products);
const pages = [
  { handle: "about", title: "About", templateSuffix: "about" },
  { handle: "a-page-of-her-own", title: "A Page Of Her Own", templateSuffix: "promise" },
  { handle: "pre-order-information", title: "Pre-order Information", templateSuffix: "pre-order-information" },
  { handle: "build-your-agenda", title: "Build Your Agenda", templateSuffix: "build-your-agenda" },
  ...Object.entries(content).map(([handle, p]) => ({ handle, title: p.title, body: local(p.html) })),
];

const CLI = path.join(execSync("npm root -g").toString().trim(), "@shopify/cli/bin/run.js"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agende-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let n = 0; const problems = [];
const note = (m) => { console.log(`  ! ${m}`); problems.push(m); };
const cli = (args) => new Promise((ok, no) => execFile(process.execPath, [CLI, ...args], { maxBuffer: 1 << 28, cwd: ROOT }, (e, out, err) => (e ? no(new Error(`${err}\n${out}`.trim().slice(-900) || e.message)) : ok(out))));
const gql = async (query, variables = {}) => {
  const id = ++n, f = (x) => path.join(tmp, `${id}.${x}`); fs.writeFileSync(f("graphql"), query); fs.writeFileSync(f("json"), JSON.stringify(variables));
  for (let t = 0; ; t++) try {
    await cli(["store", "execute", "--store", store, "--query-file", f("graphql"), "--variable-file", f("json"), "--version", VERSION, "--output-file", f("out"), "--json", "--no-input", ...(/^\s*mutation/.test(query) ? ["--allow-mutations"] : [])]);
    const r = JSON.parse(fs.readFileSync(f("out"), "utf8")); return r.data ?? r;
  } catch (e) { if (t >= 4 || !(/throttled/i.test(e.message) || (!/^\s*mutation/.test(query) && /ECONN|ETIMEDOUT|ENOTFOUND|socket|network|fetch failed/i.test(e.message)))) throw e; await sleep(3000 * (t + 1)); }
};
const run = async (what, query, variables) => {
  const data = await gql(query, variables);
  for (const v of Object.values(data)) for (const e of v?.userErrors ?? []) note(`${what} : ${e.message}`);
  return data;
};
const index = (nodes) => Object.fromEntries(nodes.map((x) => [x.handle, x.id]));

try {
  if (!(await gql("{shop{name}}").then(() => true, () => false)) && spawnSync(process.execPath, [CLI, "store", "auth", "--store", store, "--scopes", SCOPES], { stdio: "inherit" }).status) throw new Error("connexion refusée");
  const s = await gql(`{shop{name currencyCode} publications(first:20){nodes{id name}} products(first:250){nodes{id handle}} collections(first:250){nodes{id handle}} pages(first:250){nodes{id handle}} menus(first:50){nodes{id handle}} themes(first:50){nodes{id name}} files(first:5,query:"filename:AGENDES_creme"){nodes{id}}}`);
  console.log(`Boutique : ${s.shop.name}, ${s.shop.currencyCode}, ${s.products.nodes.length} produits`);
  const channel = s.publications.nodes.find((p) => /online store|boutique en ligne/i.test(p.name))?.id;
  if (!channel) throw new Error("canal Boutique en ligne introuvable");
  const products = index(s.products.nodes), colls = index(s.collections.nodes), pageIds = index(s.pages.nodes), menus = index(s.menus.nodes);
  const mine = catalog.products.filter((p) => !products[p.handle]);

  if (!s.files.nodes.length) await run("Logo", `mutation($files:[FileCreateInput!]!){fileCreate(files:$files){files{id} userErrors{message}}}`, { files: [{ filename: "AGENDES_creme.png", contentType: "IMAGE", alt: "AGENDES", originalSource: `${MEDIA}/img/agendes-logo-creme.png` }] });

  let next = 0, done = 0;
  await Promise.all([0, 1, 2].map(async () => { while (next < mine.length) {
    const p = mine[next++];
    try {
      const tabs = p.accordions.filter((a) => !/shipping/i.test(a.title)).map((a) => ({ title: a.title, html: local(a.html) })); // shipping tab is in the theme template
      const d = await run(p.handle, `mutation($input:ProductSetInput!,$id:ProductSetIdentifiers){productSet(input:$input,identifier:$id,synchronous:true){product{id} userErrors{message}}}`, { id: { handle: p.handle }, input: {
        title: p.title, handle: p.handle, descriptionHtml: local(p.description), vendor: "AGENDES", productType: p.type || (sets.has(p.handle) ? "Full Set" : ""), status: "ACTIVE",
        productOptions: [{ name: "Title", position: 1, values: [{ name: "Default Title" }] }],
        variants: [{ optionValues: [{ optionName: "Title", name: "Default Title" }], price: p.price.toFixed(2) }],
        files: p.images.map((i) => ({ originalSource: MEDIA + i.replace("/agende-demo", ""), contentType: "IMAGE", alt: p.title })),
        metafields: tabs.length ? [{ namespace: "custom", key: "accordions", type: "json", value: JSON.stringify(tabs) }] : [],
      } });
      if (d.productSet.product) products[p.handle] = d.productSet.product.id;
    } catch (e) { note(`${p.handle} : ${e.message}`); }
    console.log(`Produits : ${++done}/${mine.length} ${p.handle}`);
  } }));

  const created = [];
  for (const c of collections.filter((c) => !colls[c.handle])) {
    const ids = c.products.map((h) => products[h]).filter(Boolean);
    const d = await run(`Collection ${c.title}`, `mutation($input:CollectionInput!){collectionCreate(input:$input){collection{id} userErrors{message}}}`, { input: { title: c.title, handle: c.handle, descriptionHtml: c.description ?? "", sortOrder: "MANUAL", products: ids } });
    const id = d.collectionCreate.collection?.id; if (!id) continue; colls[c.handle] = id; created.push(id);
    await run(`Ordre ${c.title}`, `mutation($id:ID!,$moves:[MoveInput!]!){collectionReorderProducts(id:$id,moves:$moves){userErrors{message}}}`, { id, moves: ids.map((x, i) => ({ id: x, newPosition: String(i) })) });
  }
  console.log("Collections : ok");

  const publish = [...mine.map((p) => products[p.handle]).filter(Boolean), ...created];
  for (let i = 0; i < publish.length; i += 20) { const c = publish.slice(i, i + 20);
    await run("Publication", `mutation($input:[PublicationInput!]!,${c.map((_, k) => `$i${k}:ID!`).join(",")}){${c.map((_, k) => `i${k}:publishablePublish(id:$i${k},input:$input){userErrors{message}}`).join(" ")}}`, { input: [{ publicationId: channel }], ...Object.fromEntries(c.map((x, k) => [`i${k}`, x])) }); }

  for (const p of pages.filter((p) => !pageIds[p.handle])) {
    const d = await run(`Page ${p.title}`, `mutation($page:PageCreateInput!){pageCreate(page:$page){page{id} userErrors{message}}}`, { page: { isPublished: true, ...p } });
    if (d.pageCreate.page) pageIds[p.handle] = d.pageCreate.page.id;
  }
  console.log("Pages : ok");

  const col = (title, h) => ({ title, type: "COLLECTION", resourceId: colls[h] }), page = (title, h) => ({ title, type: "PAGE", resourceId: pageIds[h] });
  const wanted = {
    "agende-main-menu": ["AGENDES main menu", [{ title: "Home", type: "FRONTPAGE", url: "/" },
      { ...col("Shop", "agendes-shop-all"), items: [col("The Full Sets", "bundles"), col("Agendas", "agendas"), col("Leather Inserts", "leather-inserts"), col("Paper Refills", "paper-inserts"), col("Charms", "charms"), col("Shop All", "agendes-shop-all")] },
      page("About", "about"), page("Build", "build-your-agenda")]],
    "agende-footer": ["AGENDES footer", [page("Our Promise", "a-page-of-her-own"), page("Get In Touch", "contact"), page("Pre-order Information", "pre-order-information"), page("Shipping & Returns", "shipping-and-returns"), page("Returns Portal", "shipping-and-returns"), page("Privacy Policy", "privacy-policy")]],
  };
  for (const [handle, [title, items]] of Object.entries(wanted)) if (!menus[handle]) await run(`Menu ${handle}`, `mutation($title:String!,$handle:String!,$items:[MenuItemCreateInput!]!){menuCreate(title:$title,handle:$handle,items:$items){menu{id} userErrors{message}}}`, { title, handle, items });
  console.log("Menus : ok");

  if (s.themes.nodes.some((t) => t.name === THEME)) console.log(`Thème « ${THEME} » : déjà présent`);
  else try { console.log(await cli(["theme", "push", "--store", store, "--path", path.join(ROOT, "shopify-theme"), "--unpublished", "--theme", THEME, "--json"])); } catch (e) { note(`Thème : ${e.message}`); }
  console.log(problems.length ? `\nTerminé, ${problems.length} point(s) à regarder :\n- ${problems.join("\n- ")}` : "\nTerminé sans erreur.");
} catch (e) { console.error(`\nArrêt : ${e.message}`); process.exitCode = 1; } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
