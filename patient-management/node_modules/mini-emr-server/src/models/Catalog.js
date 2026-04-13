import { count, findOne, insertOne, resetCollections } from "../store/fileStore.js";

export default class Catalog {
  static countDocuments() {
    return count("catalog");
  }

  static deleteMany() {
    return resetCollections(["catalog"]);
  }

  static create(payload) {
    return insertOne("catalog", payload);
  }

  static findOne() {
    return findOne("catalog", {});
  }
}
