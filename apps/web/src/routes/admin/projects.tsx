import { createFileRoute } from "@tanstack/react-router";
import { omit } from "es-toolkit";
import { projectInput, type Project } from "@thefakeadam/validation";
import { useTranslation } from "react-i18next";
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
    const { t } = useTranslation("admin", { keyPrefix: "projects" });
    const { t: tCrud } = useTranslation("admin", { keyPrefix: "crud" });
    const categoryName = new Map(categories.map((c) => [c.id, c.name.fr]));
    // Grouped like the public page: by category, then by order.
    const rows = [...projects].sort(
      (a, b) =>
        categories.findIndex((c) => c.id === a.categoryId) -
          categories.findIndex((c) => c.id === b.categoryId) || a.sortOrder - b.sortOrder,
    );
    return (
      <CrudPage<Project>
        title={t("title")}
        noun={t("noun")}
        intro={t("intro")}
        rows={rows}
        schema={projectInput}
        columns={[
          { label: t("category"), cell: (r) => categoryName.get(r.categoryId) ?? "—" },
          { label: t("order"), cell: (r) => r.sortOrder },
          { label: t("titleField"), cell: (r) => r.title.fr },
          { label: t("status"), cell: (r) => (r.published ? tCrud("published") : tCrud("draft")) },
        ]}
        fields={[
          {
            name: "categoryId",
            label: t("category"),
            kind: "select",
            options: categories.map((c) => ({ value: c.id, label: c.name.fr })),
          },
          { name: "title", label: t("titleField"), kind: "i18n" },
          { name: "text", label: t("text"), kind: "i18n", multiline: true },
          { name: "stack", label: t("stack"), kind: "i18n" },
          { name: "tag", label: t("tag"), kind: "i18n" },
          { name: "url", label: t("url"), kind: "url", hint: "https://…" },
          { name: "sortOrder", label: t("sortOrder"), kind: "number" },
          { name: "published", label: t("published"), kind: "bool" },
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
