import { createFileRoute } from "@tanstack/react-router";
import { omit } from "es-toolkit";
import { categoryInput, type Category } from "@thefakeadam/validation";
import { CrudPage } from "../../components/admin/CrudPage";
import { api } from "../../lib/api";

export const Route = createFileRoute("/admin/categories")({
  loader: async () => (await api().GET("/api/admin/categories")).data ?? [],
  component: function Categories() {
    const rows = Route.useLoaderData();
    return (
      <CrudPage<Category>
        title="Catégories"
        noun="catégorie"
        intro="Chaque catégorie est une ligne de la section 01 · Projets ; un clic ouvre ses projets."
        rows={rows}
        schema={categoryInput}
        columns={[
          { label: "Ordre", cell: (r) => r.sortOrder },
          { label: "Nom", cell: (r) => r.name.fr },
          { label: "Adresse", cell: (r) => <code>/fr/projects/{r.slug}</code> },
        ]}
        fields={[
          { name: "name", label: "Nom", kind: "i18n" },
          { name: "slug", label: "Slug (adresse)", kind: "text", hint: "ex. developpement-web" },
          { name: "sortOrder", label: "Ordre d’affichage", kind: "number" },
        ]}
        empty={() => ({ name: { fr: "", en: "", ar: "" }, slug: "", sortOrder: rows.length })}
        toValues={(r) => omit(r, ["id"])}
        save={(body, id) =>
          id
            ? api().PATCH("/api/admin/categories/{id}", {
                params: { path: { id } },
                body: body as never,
              })
            : api().POST("/api/admin/categories", { body: body as never })
        }
        remove={(id) => api().DELETE("/api/admin/categories/{id}", { params: { path: { id } } })}
      />
    );
  },
});
