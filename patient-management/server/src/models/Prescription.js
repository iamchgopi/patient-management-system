import { count, deleteOne, findMany, insertMany, insertOne, resetCollections, updateOne } from "../store/fileStore.js";

export default class Prescription {
  static countDocuments() {
    return count("prescriptions");
  }

  static deleteMany() {
    return resetCollections(["prescriptions"]);
  }

  static create(payload) {
    return insertOne("prescriptions", payload);
  }

  static insertMany(payloads) {
    return insertMany("prescriptions", payloads);
  }

  static find(filter = {}) {
    return findMany("prescriptions", filter);
  }

  static findOneAndUpdate(filter, updates) {
    return updateOne("prescriptions", filter, updates);
  }

  static findOneAndDelete(filter) {
    return deleteOne("prescriptions", filter);
  }
}
