import { createFileRoute } from "@tanstack/react-router";
import { omit } from "es-toolkit";
import { projectInput, type Project } from "@thefakeadam/validation";
import { CrudPage } from "../../components/admin/CrudPage";
import { api } from "../../lib/api";

export const Route = createFileRoute("/admin/projects")({
  loader: async () => {
    const [projects, categories] = await Promise.all([
      api().GET("/api/admin/projects"),
      api().GET("/api/admin/categories"),
    ]);
    return { projects: projects.data ?? [], categories: categories.data ?? [] };
  },
  component: function Projects() {
    const { projects, categories } = Route.useLoaderData();
    const categoryName = new Map(categories.map((c) => [c.id, c.name.fr]));
    // Grouped like the public page: by category, then by order.
    const rows = [...projects].sort(
      (a, b) =>
        categories.findIndex((c) => c.id === a.categoryId) -
          categories.findIndex((c) => c.id === b.categoryId) || a.sortOrder - b.sortOrder,
    );
    return (
      <CrudPage<Project>
        title="Projets"
        noun="projet"
        intro="Les projets de la section 01, rangés par catégorie. Un projet non publié reste caché."
        rows={rows}
        schema={projectInput}
        columns={[
          { label: "Catégorie", cell: (r) => categoryName.get(r.categoryId) ?? "—" },
          { label: "Ordre", cell: (r) => r.sortOrder },
          { label: "Titre", cell: (r) => r.title.fr },
          { label: "Statut", cell: (r) => (r.published ? "Publié" : "Brouillon") },
        ]}
        fields={[
          {
            name: "categoryId",
            label: "Catégorie",
            kind: "select",
            options: categories.map((c) => ({ value: c.id, label: c.name.fr })),
          },
          { name: "title", label: "Titre", kind: "i18n" },
          { name: "text", label: "Description", kind: "i18n", multiline: true },
          { name: "stack", label: "Outils", kind: "i18n" },
          { name: "tag", label: "Étiquette", kind: "i18n" },
          { name: "url", label: "Lien (optionnel)", kind: "url", hint: "https://…" },
          { name: "sortOrder", label: "Ordre dans la catégorie", kind: "number" },
          { name: "published", label: "Publié", kind: "bool" },
        ]}
        empty={() => ({
          categoryId: categories[0]?.id ?? "",
          title: { fr: "", en: "", ar: "" },
          text: { fr: "", en: "", ar: "" },
          stack: { fr: "", en: "", ar: "" },
          tag: { fr: "", en: "", ar: "" },
          url: "",
          sortOrder: 0,
          published: true,
        })}
        toValues={(r) => ({ ...omit(r, ["id"]), url: r.url ?? "" })}
        save={(body, id) =>
          id
            ? api().PATCH("/api/admin/projects/{id}", {
                params: { path: { id } },
                body: body as never,
              })
            : api().POST("/api/admin/projects", { body: body as never })
        }
        remove={(id) => api().DELETE("/api/admin/projects/{id}", { params: { path: { id } } })}
      />
    );
  },
});
