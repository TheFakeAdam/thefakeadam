import { createFileRoute } from "@tanstack/react-router";
import { omit } from "es-toolkit";
import { journeyInput, type JourneyItem } from "@thefakeadam/validation";
import { CrudPage } from "../../components/admin/CrudPage";
import { api } from "../../lib/api";

export const Route = createFileRoute("/admin/journey")({
  loader: async () => (await api().GET("/api/admin/journey")).data ?? [],
  component: function Journey() {
    const rows = Route.useLoaderData();
    return (
      <CrudPage<JourneyItem>
        title="Parcours"
        noun="étape"
        intro="La frise « 03 / Parcours » de la page d’accueil et de /fr/journey."
        rows={rows}
        schema={journeyInput}
        columns={[
          { label: "Ordre", cell: (r) => r.sortOrder },
          { label: "Période", cell: (r) => r.period.fr },
          { label: "Intitulé", cell: (r) => r.title.fr },
          { label: "En cours", cell: (r) => (r.current ? "Oui" : "—") },
        ]}
        fields={[
          { name: "period", label: "Période et lieu", kind: "i18n" },
          { name: "title", label: "Intitulé", kind: "i18n" },
          { name: "text", label: "Description", kind: "i18n", multiline: true },
          { name: "current", label: "Étape en cours (point plein)", kind: "bool" },
          { name: "sortOrder", label: "Ordre d’affichage", kind: "number" },
        ]}
        empty={() => ({
          period: { fr: "", en: "", ar: "" },
          title: { fr: "", en: "", ar: "" },
          text: { fr: "", en: "", ar: "" },
          current: false,
          sortOrder: rows.length,
        })}
        toValues={(r) => omit(r, ["id"])}
        save={(body, id) =>
          id
            ? api().PATCH("/api/admin/journey/{id}", {
                params: { path: { id } },
                body: body as never,
              })
            : api().POST("/api/admin/journey", { body: body as never })
        }
        remove={(id) => api().DELETE("/api/admin/journey/{id}", { params: { path: { id } } })}
      />
    );
  },
});
