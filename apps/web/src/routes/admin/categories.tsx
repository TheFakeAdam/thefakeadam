import { createFileRoute } from "@tanstack/react-router";
import { omit } from "es-toolkit";
import { categoryInput, type Category } from "@thefakeadam/validation";
import { useTranslation } from "react-i18next";
import { CrudPage } from "../../components/admin/CrudPage";
import { api } from "../../lib/api";

export const Route = createFileRoute("/admin/categories")({
  loader: async () => (await api().GET("/api/admin/categories")).data ?? [],
  component: function Categories() {
    const rows = Route.useLoaderData();
    const { t } = useTranslation("admin", { keyPrefix: "categories" });
    return (
      <CrudPage<Category>
        title={t("title")}
        noun={t("noun")}
        intro={t("intro")}
        rows={rows}
        schema={categoryInput}
        columns={[
          { label: t("order"), cell: (r) => r.sortOrder },
          { label: t("name"), cell: (r) => r.name.fr },
          { label: t("address"), cell: (r) => <code>/fr/projects/{r.slug}</code> },
        ]}
        fields={[
          { name: "name", label: t("name"), kind: "i18n" },
          { name: "slug", label: t("slug"), kind: "text", hint: t("slugHint") },
          { name: "sortOrder", label: t("sortOrder"), kind: "number" },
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
