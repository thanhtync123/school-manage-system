import db from "../db";

export async function createUser(user) {
  return await db.users.add(user);
}

export async function findUser(username, password) {
  return await db.users
    .where({ username, password })
    .first();
}
