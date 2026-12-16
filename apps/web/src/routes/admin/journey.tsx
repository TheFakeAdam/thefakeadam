import { createFileRoute } from "@tanstack/react-router";
import { omit } from "es-toolkit";
import { journeyInput, type JourneyItem } from "@thefakeadam/validation";
import { useTranslation } from "react-i18next";
import { CrudPage } from "../../components/admin/CrudPage";
import { api } from "../../lib/api";

export const Route = createFileRoute("/admin/journey")({
  loader: async () => (await api().GET("/api/admin/journey")).data ?? [],
  component: function Journey() {
    const rows = Route.useLoaderData();
    const { t } = useTranslation("admin", { keyPrefix: "journey" });
    const { t: tCrud } = useTranslation("admin", { keyPrefix: "crud" });
    return (
      <CrudPage<JourneyItem>
        title={t("title")}
        noun={t("noun")}
        intro={t("intro")}
        rows={rows}
        schema={journeyInput}
        columns={[
          { label: t("order"), cell: (r) => r.sortOrder },
          { label: t("period"), cell: (r) => r.period.fr },
          { label: t("titleField"), cell: (r) => r.title.fr },
          { label: t("current"), cell: (r) => (r.current ? tCrud("yes") : "—") },
        ]}
        fields={[
          { name: "period", label: t("periodField"), kind: "i18n" },
          { name: "title", label: t("titleField"), kind: "i18n" },
          { name: "text", label: t("text"), kind: "i18n", multiline: true },
          { name: "current", label: t("currentField"), kind: "bool" },
          { name: "sortOrder", label: t("sortOrder"), kind: "number" },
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
