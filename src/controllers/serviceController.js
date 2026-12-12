
const { Service } = require('../models');

// Get all active services
const getServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { isActive: true },
      order: [['name', 'ASC']],
    });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    console.error('Get services error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve services.',
    });
  }
};

// Get one service
const getServiceById = async (req, res) => {
  try {
    const service = await Service.findOne({
      where: {
        id: req.params.id,
        isActive: true,
      },
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    return res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    console.error('Get service error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve service.',
    });
  }
};

// Create a service (admin only)
const createService = async (req, res) => {
  try {
    const { name, description, durationMinutes, fee } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Service name is required.',
      });
    }

    const service = await Service.create({
      name: name.trim(),
      description,
      durationMinutes: durationMinutes || 30,
      fee: fee ?? 0,
    });

    return res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      service,
    });
  } catch (error) {
    console.error('Create service error:', error.message);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'A service with this name already exists.',
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Unable to create service. Check the supplied values.',
    });
  }
};

// Update a service (admin only)
const updateService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    const allowedFields = [
      'name',
      'description',
      'durationMinutes',
      'fee',
      'isActive',
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (typeof updates.name === 'string') {
      updates.name = updates.name.trim();
    }

    await service.update(updates);

    return res.status(200).json({
      success: true,
      message: 'Service updated successfully.',
      service,
    });
  } catch (error) {
    console.error('Update service error:', error.message);

    return res.status(400).json({
      success: false,
      message: 'Unable to update service. Check the supplied values.',
    });
  }
};

// Deactivate a service (admin only)
const deactivateService = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    await service.update({ isActive: false });

    return res.status(200).json({
      success: true,
      message: 'Service deactivated successfully.',
    });
  } catch (error) {
    console.error('Deactivate service error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to deactivate service.',
    });
  }
};

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deactivateService,
};
