import { count, findMany, findOne, insertOne, replaceOne, resetCollections } from "../store/fileStore.js";

class PatientDocument {
  constructor(record) {
    Object.assign(this, record);
  }

  async save() {
    const updated = await replaceOne(
      "patients",
      this._id,
      {
        name: this.name,
        email: this.email,
        passwordHash: this.passwordHash
      },
      (record) => new PatientDocument(record)
    );

    Object.assign(this, updated);
    return this;
  }
}

export default class Patient {
  static countDocuments() {
    return count("patients");
  }

  static deleteMany() {
    return resetCollections(["patients"]);
  }

  static create(payload) {
    return insertOne(
      "patients",
      {
        name: payload.name,
        email: payload.email.toLowerCase(),
        passwordHash: payload.passwordHash
      },
      (record) => new PatientDocument(record)
    );
  }

  static find() {
    return findMany("patients", {}, (record) => new PatientDocument(record));
  }

  static findOne(filter) {
    return findOne("patients", filter, (record) => new PatientDocument(record));
  }

  static findById(id) {
    return findOne("patients", { _id: id }, (record) => new PatientDocument(record));
  }
}
