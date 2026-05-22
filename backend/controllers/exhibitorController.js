const ExhibitorProfile = require('../models/ExhibitorProfile');
const Booth = require('../models/Booth');

// POST - Exhibitor applies for an expo
const applyAsExhibitor = async (req, res) => {
    try {
        const { expoId, companyName, description, category, website, address, phone, products } = req.body;

        // Check if already applied
        const existing = await ExhibitorProfile.findOne({ 
            user: req.user.id, 
            expo: expoId 
        });
        if (existing) {
            return res.status(400).json({ message: 'You have already applied for this expo' });
        }

        const application = await ExhibitorProfile.create({
            user: req.user.id,
            expo: expoId,
            companyName,
            description,
            category,
            website,
            address,
            phone,
            products: products || [],
            applicationStatus: 'pending'
        });

        res.status(201).json({ 
            message: 'Application submitted successfully', 
            application 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET - Exhibitor gets their own applications
const getMyApplications = async (req, res) => {
    try {
        const applications = await ExhibitorProfile.find({ user: req.user.id })
            .populate('expo', 'title startDate endDate location status')
            .populate('booth', 'boothNumber size price status')
            .sort({ createdAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET - Admin gets all applications
const getAllApplications = async (req, res) => {
    try {
        const { status, expoId } = req.query;
        const filter = {};
        if (status) filter.applicationStatus = status;
        if (expoId) filter.expo = expoId;

        const applications = await ExhibitorProfile.find(filter)
            .populate('user', 'name email phone')
            .populate('expo', 'title startDate location')
            .populate('booth', 'boothNumber size')
            .sort({ createdAt: -1 });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET - Single application
const getApplicationById = async (req, res) => {
    try {
        const application = await ExhibitorProfile.findById(req.params.id)
            .populate('user', 'name email phone')
            .populate('expo', 'title startDate endDate location')
            .populate('booth', 'boothNumber size price');
        if (!application) return res.status(404).json({ message: 'Application not found' });
        res.json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT - Admin approves or rejects application
const updateApplicationStatus = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;
        const application = await ExhibitorProfile.findById(req.params.id);
        if (!application) return res.status(404).json({ message: 'Application not found' });

        application.applicationStatus = status;
        if (status === 'rejected' && rejectionReason) {
            application.rejectionReason = rejectionReason;
        }
        await application.save();

        res.json({ 
            message: `Application ${status} successfully`, 
            application 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT - Admin assigns booth to exhibitor
const assignBooth = async (req, res) => {
    try {
        const { boothId } = req.body;
        const application = await ExhibitorProfile.findById(req.params.id);
        if (!application) return res.status(404).json({ message: 'Application not found' });
        if (application.applicationStatus !== 'approved') {
            return res.status(400).json({ message: 'Application must be approved first' });
        }

        const booth = await Booth.findById(boothId);
        if (!booth) return res.status(404).json({ message: 'Booth not found' });
        if (booth.status !== 'available') {
            return res.status(400).json({ message: 'Booth is not available' });
        }

        // Assign booth
        booth.status = 'occupied';
        booth.exhibitor = application.user;
        await booth.save();

        application.booth = boothId;
        await application.save();

        res.json({ message: 'Booth assigned successfully', application });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { 
    applyAsExhibitor, 
    getMyApplications,
    getAllApplications, 
    getApplicationById,
    updateApplicationStatus,
    assignBooth
};