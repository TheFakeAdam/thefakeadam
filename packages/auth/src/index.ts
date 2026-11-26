// Shared RBAC definition used by the API (server) and the web auth client.
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

const statement = {
  ...defaultStatements,
  project: ["create", "read", "update", "delete"],
} as const;

export const ac = createAccessControl(statement);

export const roles = {
  user: ac.newRole({ project: ["read"] }),
  admin: ac.newRole({
    ...adminAc.statements,
    project: ["create", "read", "update", "delete"],
  }),
};
