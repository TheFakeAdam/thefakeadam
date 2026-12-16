import { createFileRoute } from "@tanstack/react-router";
import { omit } from "es-toolkit";
import { skillInput, type Skill } from "@thefakeadam/validation";
import { useTranslation } from "react-i18next";
import { CrudPage } from "../../components/admin/CrudPage";
import { api } from "../../lib/api";

export const Route = createFileRoute("/admin/skills")({
  loader: async () => (await api().GET("/api/admin/skills")).data ?? [],
  component: function Skills() {
    const rows = Route.useLoaderData();
    const { t } = useTranslation("admin", { keyPrefix: "skills" });
    return (
      <CrudPage<Skill>
        title={t("title")}
        noun={t("noun")}
        intro={t("intro")}
        rows={rows}
        schema={skillInput}
        columns={[
          { label: t("order"), cell: (r) => r.sortOrder },
          { label: t("label"), cell: (r) => r.label.fr },
          { label: t("value"), cell: (r) => r.value.fr },
        ]}
        fields={[
          { name: "label", label: t("label"), kind: "i18n" },
          { name: "value", label: t("value"), kind: "i18n", multiline: true },
          { name: "sortOrder", label: t("sortOrder"), kind: "number" },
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
