/**
 * Base Repository class providing common database operations.
 * All feature-specific repositories should extend this class.
 */
class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    return this.model.create(data);
  }

  async findById(id, select = null) {
    const query = this.model.findById(id);
    if (select) {
      query.select(select);
    }
    return query.exec();
  }

  async findOne(filter, select = null) {
    const query = this.model.findOne(filter);
    if (select) {
      query.select(select);
    }
    return query.exec();
  }

  async find(filter = {}, options = {}) {
    const {
      sort = { createdAt: -1 },
      skip = 0,
      limit = 20,
      select = null,
      populate = null,
    } = options;

    let query = this.model.find(filter).sort(sort).skip(skip).limit(limit);

    if (select) {
      query = query.select(select);
    }

    if (populate) {
      if (Array.isArray(populate)) {
        populate.forEach((p) => {
          query = query.populate(p);
        });
      } else {
        query = query.populate(populate);
      }
    }

    return query.exec();
  }

  async findWithPagination(filter = {}, pagination = {}, sort = {}) {
    const { page = 1, limit = 20, skip = 0 } = pagination;
    const sortObj = Object.keys(sort).length > 0 ? sort : { createdAt: -1 };

    const [data, total] = await Promise.all([
      this.model.find(filter).sort(sortObj).skip(skip).limit(limit).exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return { data, total };
  }

  async updateById(id, data) {
    return this.model.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).exec();
  }

  async updateOne(filter, data) {
    return this.model.findOneAndUpdate(filter, data, {
      new: true,
      runValidators: true,
    }).exec();
  }

  async deleteById(id) {
    return this.model.findByIdAndDelete(id).exec();
  }

  async deleteOne(filter) {
    return this.model.findOneAndDelete(filter).exec();
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter).exec();
  }

  async exists(filter) {
    return this.model.exists(filter).exec();
  }

  async distinct(field, filter = {}) {
    return this.model.distinct(field, filter).exec();
  }

  /**
   * Execute an aggregation pipeline.
   * @param {Array} pipeline
   */
  async aggregate(pipeline) {
    return this.model.aggregate(pipeline).exec();
  }

  /**
   * Bulk write operations.
   * @param {Array} operations
   */
  async bulkWrite(operations) {
    return this.model.bulkWrite(operations);
  }

  /**
   * Start a Mongoose session for transactions.
   */
  async startSession() {
    return this.model.startSession();
  }
}

export default BaseRepository;