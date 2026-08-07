/**
 * Base Service class providing common business logic.
 * All feature-specific services should extend this class.
 */
class BaseService {
  constructor(repository) {
    this.repository = repository;
  }

  async create(data) {
    return this.repository.create(data);
  }

  async getById(id) {
    return this.repository.findById(id);
  }

  async getOne(filter) {
    return this.repository.findOne(filter);
  }

  async getAll(filter = {}, options = {}) {
    return this.repository.find(filter, options);
  }

  async update(id, data) {
    return this.repository.updateById(id, data);
  }

  async updateOne(filter, data) {
    return this.repository.updateOne(filter, data);
  }

  async delete(id) {
    return this.repository.deleteById(id);
  }

  async list(filter = {}, pagination = {}, sort = {}) {
    return this.repository.findWithPagination(filter, pagination, sort);
  }

  async count(filter = {}) {
    return this.repository.count(filter);
  }

  async exists(filter) {
    return this.repository.exists(filter);
  }
}

export default BaseService;