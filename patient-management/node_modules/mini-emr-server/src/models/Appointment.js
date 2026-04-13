import { count, deleteOne, findMany, insertMany, insertOne, resetCollections, updateOne } from "../store/fileStore.js";

export default class Appointment {
  static countDocuments() {
    return count("appointments");
  }

  static deleteMany() {
    return resetCollections(["appointments"]);
  }

  static create(payload) {
    return insertOne("appointments", payload);
  }

  static insertMany(payloads) {
    return insertMany("appointments", payloads);
  }

  static find(filter = {}) {
    return findMany("appointments", filter);
  }

  static findOneAndUpdate(filter, updates) {
    return updateOne("appointments", filter, updates);
  }

  static findOneAndDelete(filter) {
    return deleteOne("appointments", filter);
  }
}
