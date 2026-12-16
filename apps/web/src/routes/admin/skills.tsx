import { createFileRoute } from "@tanstack/react-router";
import { omit } from "es-toolkit";
import { skillInput, type Skill } from "@thefakeadam/validation";
import { CrudPage } from "../../components/admin/CrudPage";
import { api } from "../../lib/api";

export const Route = createFileRoute("/admin/skills")({
  loader: async () => (await api().GET("/api/admin/skills")).data ?? [],
  component: function Skills() {
    const rows = Route.useLoaderData();
    return (
      <CrudPage<Skill>
        title="Compétences"
        noun="compétence"
        intro="« 03.1 / Compétences » : une ligne par domaine, sur l’accueil et /fr/journey."
        rows={rows}
        schema={skillInput}
        columns={[
          { label: "Ordre", cell: (r) => r.sortOrder },
          { label: "Domaine", cell: (r) => r.label.fr },
          { label: "Détail", cell: (r) => r.value.fr },
        ]}
        fields={[
          { name: "label", label: "Domaine", kind: "i18n" },
          { name: "value", label: "Détail", kind: "i18n", multiline: true },
          { name: "sortOrder", label: "Ordre d’affichage", kind: "number" },
        ]}
        empty={() => ({
          label: { fr: "", en: "", ar: "" },
          value: { fr: "", en: "", ar: "" },
          sortOrder: rows.length,
        })}
        toValues={(r) => omit(r, ["id"])}
        save={(body, id) =>
          id
            ? api().PATCH("/api/admin/skills/{id}", {
                params: { path: { id } },
                body: body as never,
              })
            : api().POST("/api/admin/skills", { body: body as never })
        }
        remove={(id) => api().DELETE("/api/admin/skills/{id}", { params: { path: { id } } })}
      />
    );
  },
});
