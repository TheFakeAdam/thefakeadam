import { useRouter } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { z } from "zod";

// One page = one table: a list, a dialog form (create / edit) and delete. The form is checked
// with the same Zod schema the API uses, so errors match what the server would answer.

export type I18n = { fr: string; en: string; ar: string };
export type Field =
  | { name: string; label: string; kind: "i18n"; multiline?: boolean; hint?: string }
  | { name: string; label: string; kind: "text" | "url" | "number"; hint?: string }
  | { name: string; label: string; kind: "bool"; hint?: string }
  | { name: string; label: string; kind: "select"; options: { value: string; label: string }[] };

type Values = Record<string, unknown>;
type Result = { error?: unknown };

export function CrudPage<Row extends { id: string }>(props: {
  title: string;
  intro: ReactNode;
  rows: Row[];
  columns: { label: string; cell: (row: Row) => ReactNode }[];
  fields: Field[];
  schema: z.ZodType;
  empty: () => Values;
  toValues: (row: Row) => Values;
  save: (values: unknown, id?: string) => Promise<Result>;
  remove: (id: string) => Promise<Result>;
  noun: string;
}) {
  const { t } = useTranslation("admin", { keyPrefix: "crud" });
  const { t: tAdmin } = useTranslation("admin");
  const message = (error: unknown) =>
    (error as { error?: string })?.error ?? tAdmin("errors.generic");
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<{ id?: string; values: Values } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  const open = (id?: string, values = props.empty()) => {
    setEditing({ id, values });
    setErrors({});
    dialog.current?.showModal();
  };
  const close = () => {
    dialog.current?.close();
    setEditing(null);
  };
  const set = (name: string, value: unknown) =>
    setEditing((e) => e && { ...e, values: { ...e.values, [name]: value } });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const parsed = props.schema.safeParse(editing.values);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message])));
      return;
    }
    const { error } = await props.save(parsed.data, editing.id);
    if (error) return setErrors({ _: message(error) });
    close();
    setNotice(editing.id ? t("saved") : t("created"));
    await router.invalidate();
  };

  const remove = async (row: Row) => {
    if (!confirm(t("confirmDelete", { noun: props.noun }))) return;
    const { error } = await props.remove(row.id);
    setNotice(error ? message(error) : t("deleted"));
    await router.invalidate();
  };

  return (
    <section className="admin-page">
      <header className="admin-head">
        <div>
          <h1>{props.title}</h1>
          <p className="muted">{props.intro}</p>
        </div>
        <button type="button" className="pill solid" onClick={() => open()}>
          {t("add")}
        </button>
      </header>
      <output className="admin-notice">{notice}</output>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              {props.columns.map((c) => (
                <th key={c.label} scope="col">
                  {c.label}
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">{t("actions")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {props.rows.length === 0 && (
              <tr>
                <td colSpan={props.columns.length + 1} className="muted">
                  {t("empty")}
                </td>
              </tr>
            )}
            {props.rows.map((row) => (
              <tr key={row.id}>
                {props.columns.map((c) => (
                  <td key={c.label}>{c.cell(row)}</td>
                ))}
                <td className="row-actions">
                  <button
                    type="button"
                    className="pill"
                    onClick={() => open(row.id, props.toValues(row))}
                  >
                    {t("edit")}
                  </button>
                  <button type="button" className="pill danger" onClick={() => remove(row)}>
                    {t("delete")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dialog
        ref={dialog}
        className="admin-dialog"
        aria-labelledby="crud-title"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form onSubmit={submit} noValidate>
            <h2 id="crud-title">
              {t(editing.id ? "dialogEdit" : "dialogAdd", { noun: props.noun })}
            </h2>
            {props.fields.map((f) => (
              <FieldInput
                key={f.name}
                field={f}
                value={editing.values[f.name]}
                errors={errors}
                onChange={set}
              />
            ))}
            <p className="form-error" role="alert">
              {errors._}
            </p>
            <div className="dialog-actions">
              <button type="button" className="pill" onClick={close}>
                {t("cancel")}
              </button>
              <button type="submit" className="pill solid">
                {t("save")}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </section>
  );
}

const langs = [
  ["fr", "FR"],
  ["en", "EN"],
  ["ar", "AR"],
] as const;

function FieldInput({
  field,
  value,
  errors,
  onChange,
}: {
  field: Field;
  value: unknown;
  errors: Record<string, string>;
  onChange: (name: string, value: unknown) => void;
}) {
  const { t } = useTranslation("admin", { keyPrefix: "crud" });
  const error = errors[field.name];
  if (field.kind === "i18n") {
    const v = (value ?? { fr: "", en: "", ar: "" }) as I18n;
    const Input = field.multiline ? "textarea" : "input";
    return (
      <fieldset className="field i18n-field">
        <legend>{field.label}</legend>
        {langs.map(([l, label]) => (
          <label key={l} className="i18n-row">
            <span className="mono small dim">{label}</span>
            <Input
              dir={l === "ar" ? "rtl" : "ltr"}
              lang={l}
              value={v[l]}
              rows={field.multiline ? 3 : undefined}
              placeholder={l === "fr" ? t("required") : t("fallback")}
              aria-invalid={Boolean(errors[`${field.name}.${l}`]) || undefined}
              onChange={(e) => onChange(field.name, { ...v, [l]: e.target.value })}
            />
            {errors[`${field.name}.${l}`] && (
              <span className="form-error">{errors[`${field.name}.${l}`]}</span>
            )}
          </label>
        ))}
      </fieldset>
    );
  }
  if (field.kind === "bool")
    return (
      <label className="field field-inline">
        <span>{field.label}</span>
        <input
          type="checkbox"
          role="switch"
          checked={Boolean(value)}
          aria-checked={Boolean(value)}
          onChange={(e) => onChange(field.name, e.target.checked)}
        />
      </label>
    );
  if (field.kind === "select")
    return (
      <label className="field">
        <span>{field.label}</span>
        <select value={String(value ?? "")} onChange={(e) => onChange(field.name, e.target.value)}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {error && <span className="form-error">{error}</span>}
      </label>
    );
  return (
    <label className="field">
      <span>{field.label}</span>
      <input
        type={field.kind === "number" ? "number" : field.kind === "url" ? "url" : "text"}
        value={String(value ?? "")}
        aria-invalid={Boolean(error) || undefined}
        onChange={(e) =>
          onChange(field.name, field.kind === "number" ? Number(e.target.value) : e.target.value)
        }
      />
      {field.hint && <small className="dim">{field.hint}</small>}
      {error && <span className="form-error">{error}</span>}
    </label>
  );
}
