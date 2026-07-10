const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// Email transporter configuration
const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// ==================== ROUTES ====================

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running' });
});

// ==================== CONTACT FORM ENDPOINT ====================
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        // Validate required fields
        if (!name || !email || !phone || !subject || !message) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Validate phone format
        const phoneRegex = /^[0-9\s\-\+\(\)]{10,}$/;
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({ error: 'Invalid phone format' });
        }

        // Email to admin
        const adminMailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
            subject: `New Contact Form Submission: ${subject}`,
            html: `
                <h2>New Contact Form Submission</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Subject:</strong> ${subject}</p>
                <p><strong>Message:</strong></p>
                <p>${message.replace(/\n/g, '<br>')}</p>
            `
        };

        // Confirmation email to user
        const userMailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'We received your message - Luxe Salon',
            html: `
                <h2>Thank you for contacting Luxe Salon!</h2>
                <p>Hi ${name},</p>
                <p>We've received your message and will get back to you as soon as possible.</p>
                <p><strong>Your Message Details:</strong></p>
                <p><strong>Subject:</strong> ${subject}</p>
                <p><strong>Message:</strong></p>
                <p>${message.replace(/\n/g, '<br>')}</p>
                <hr>
                <p>Best regards,<br>The Luxe Salon Team</p>
            `
        };

        // Send emails
        await transporter.sendMail(adminMailOptions);
        await transporter.sendMail(userMailOptions);

        res.json({
            success: true,
            message: 'Your message has been sent successfully! We will contact you soon.'
        });

    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Error sending message. Please try again later.' });
    }
});

// ==================== APPOINTMENT BOOKING ====================
app.post('/api/appointments', async (req, res) => {
    try {
        const { name, email, phone, service, date, time, notes } = req.body;

        // Validate required fields
        if (!name || !email || !phone || !service || !date || !time) {
            return res.status(400).json({ error: 'All required fields must be filled' });
        }

        // Email notification
        const appointmentMailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Appointment Confirmation - Luxe Salon',
            html: `
                <h2>Appointment Confirmed!</h2>
                <p>Hi ${name},</p>
                <p>Your appointment has been confirmed at Luxe Salon.</p>
                <p><strong>Appointment Details:</strong></p>
                <ul>
                    <li><strong>Service:</strong> ${service}</li>
                    <li><strong>Date:</strong> ${date}</li>
                    <li><strong>Time:</strong> ${time}</li>
                    <li><strong>Notes:</strong> ${notes || 'None'}</li>
                </ul>
                <p><strong>Contact Information:</strong></p>
                <p>123 Beauty Street, New York, NY 10001<br>
                Phone: +1 (555) 123-4567</p>
                <p>If you need to reschedule or cancel, please contact us at least 24 hours in advance.</p>
                <hr>
                <p>Best regards,<br>The Luxe Salon Team</p>
            `
        };

        // Admin notification
        const adminAppointmentOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
            subject: `New Appointment Booking: ${name}`,
            html: `
                <h2>New Appointment Booking</h2>
                <p><strong>Customer Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Service:</strong> ${service}</p>
                <p><strong>Date:</strong> ${date}</p>
                <p><strong>Time:</strong> ${time}</p>
                <p><strong>Notes:</strong> ${notes || 'None'}</p>
            `
        };

        // Send emails
        await transporter.sendMail(appointmentMailOptions);
        await transporter.sendMail(adminAppointmentOptions);

        res.json({
            success: true,
            message: 'Your appointment has been booked successfully!'
        });

    } catch (error) {
        console.error('Error booking appointment:', error);
        res.status(500).json({ error: 'Error booking appointment. Please try again later.' });
    }
});

// ==================== NEWSLETTER SUBSCRIPTION ====================
app.post('/api/newsletter', async (req, res) => {
    try {
        const { email } = req.body;

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Confirmation email
        const newsletterMailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Welcome to Luxe Salon Newsletter',
            html: `
                <h2>Welcome to Luxe Salon!</h2>
                <p>Thank you for subscribing to our newsletter.</p>
                <p>You'll now receive exclusive beauty tips, promotions, and the latest trends delivered to your inbox.</p>
                <p>Stay beautiful!</p>
                <hr>
                <p>Best regards,<br>The Luxe Salon Team</p>
            `
        };

        await transporter.sendMail(newsletterMailOptions);

        res.json({
            success: true,
            message: 'Successfully subscribed to our newsletter!'
        });

    } catch (error) {
        console.error('Error subscribing to newsletter:', error);
        res.status(500).json({ error: 'Error subscribing. Please try again later.' });
    }
});

// ==================== SERVICES ENDPOINT ====================
app.get('/api/services', (req, res) => {
    const services = [
        {
            id: 1,
            category: 'Hair',
            name: 'Haircut & Styling',
            description: 'Professional haircuts tailored to your face shape and personal style',
            price: 65,
            duration: '45 minutes'
        },
        {
            id: 2,
            category: 'Hair',
            name: 'Hair Coloring',
            description: 'Full color, root touch-up, or partial highlights',
            price: 85,
            duration: '1.5 - 3 hours'
        },
        {
            id: 3,
            category: 'Facial',
            name: 'Classic Facial',
            description: 'Complete facial treatment tailored to your skin type',
            price: 70,
            duration: '60 minutes'
        },
        {
            id: 4,
            category: 'Nails',
            name: 'Manicure',
            description: 'Professional manicure including nail shaping and polish',
            price: 35,
            duration: '45 minutes'
        },
        {
            id: 5,
            category: 'Makeup',
            name: 'Bridal Makeup',
            description: 'Custom bridal makeup with trial consultation',
            price: 120,
            duration: '1 - 2 hours'
        },
        {
            id: 6,
            category: 'Wellness',
            name: 'Swedish Massage',
            description: 'Relaxing full-body massage',
            price: 75,
            duration: '60 - 90 minutes'
        }
    ];

    res.json(services);
});

// ==================== TEAM MEMBERS ENDPOINT ====================
app.get('/api/team', (req, res) => {
    const team = [
        {
            id: 1,
            name: 'Sarah Johnson',
            role: 'Senior Stylist & Director',
            specialization: 'Hair Styling',
            experience: 12,
            bio: 'With 12 years of experience, Sarah leads our team with creativity and passion.'
        },
        {
            id: 2,
            name: 'Michael Chen',
            role: 'Master Colorist',
            specialization: 'Color Treatments',
            experience: 8,
            bio: 'Specialized in color theory with over 8 years of expertise in transformative color treatments.'
        },
        {
            id: 3,
            name: 'Emily Rodriguez',
            role: 'Skincare Specialist',
            specialization: 'Facials',
            experience: 7,
            bio: 'Expert in facial treatments and skincare solutions with certified esthetics background.'
        },
        {
            id: 4,
            name: 'David Thompson',
            role: 'Nail Art Specialist',
            specialization: 'Nail Art',
            experience: 6,
            bio: 'Creative nail artist with international training in the latest nail art trends.'
        },
        {
            id: 5,
            name: 'Jessica Williams',
            role: 'Hair Extensions Expert',
            specialization: 'Hair Extensions',
            experience: 5,
            bio: 'Specializes in premium hair extensions and volume enhancement techniques.'
        },
        {
            id: 6,
            name: 'Amanda Martinez',
            role: 'Makeup Artist',
            specialization: 'Makeup',
            experience: 9,
            bio: 'Professional makeup artist for events, weddings, and special occasions.'
        }
    ];

    res.json(team);
});

// ==================== TESTIMONIALS ENDPOINT ====================
app.get('/api/testimonials', (req, res) => {
    const testimonials = [
        {
            id: 1,
            name: 'Sarah M.',
            rating: 5,
            text: 'Luxe Salon transformed my look! The stylists are professionals who really care about their craft.',
            service: 'Hair Styling'
        },
        {
            id: 2,
            name: 'Jessica T.',
            rating: 5,
            text: 'The spa treatments here are absolutely divine! I love the relaxing atmosphere.',
            service: 'Spa Treatment'
        },
        {
            id: 3,
            name: 'Emily R.',
            rating: 5,
            text: 'Best bridal experience ever! Sarah did my hair and makeup perfectly.',
            service: 'Bridal Package'
        },
        {
            id: 4,
            name: 'Michelle D.',
            rating: 5,
            text: 'The attention to detail is incredible. I\'ve been coming here for 2 years!',
            service: 'Manicure'
        },
        {
            id: 5,
            name: 'Lisa K.',
            rating: 5,
            text: 'Professional, friendly staff and amazing results every single time.',
            service: 'Hair Color'
        }
    ];

    res.json(testimonials);
});

// ==================== BLOG POSTS ENDPOINT ====================
app.get('/api/blog', (req, res) => {
    const posts = [
        {
            id: 1,
            title: '10 Essential Hair Care Tips for Healthy, Shiny Hair',
            category: 'Hair Care',
            date: '2024-07-05',
            excerpt: 'Learn the secrets to maintaining healthy, lustrous hair with our expert tips',
            content: 'Full content here...',
            author: 'Sarah Johnson'
        },
        {
            id: 2,
            title: 'Hair Color Trends for Summer 2024',
            category: 'Hair Care',
            date: '2024-07-01',
            excerpt: 'Discover the hottest hair color trends this summer!',
            content: 'Full content here...',
            author: 'Michael Chen'
        },
        {
            id: 3,
            title: 'The Perfect Skincare Routine for Your Skin Type',
            category: 'Skincare',
            date: '2024-06-25',
            excerpt: 'Build a personalized skincare routine based on your skin type',
            content: 'Full content here...',
            author: 'Emily Rodriguez'
        }
    ];

    res.json(posts);
});

// ==================== PROMOTIONS/PACKAGES ENDPOINT ====================
app.get('/api/packages', (req, res) => {
    const packages = [
        {
            id: 1,
            name: 'Bridal Package',
            description: 'Complete bridal preparation including hair, makeup, nails, and skincare',
            price: 350,
            services: ['Hair Styling', 'Makeup', 'Manicure', 'Facial']
        },
        {
            id: 2,
            name: 'Wellness Package',
            description: 'Massage, facial, body scrub, and aromatherapy for ultimate relaxation',
            price: 280,
            services: ['Massage', 'Facial', 'Body Scrub', 'Aromatherapy']
        },
        {
            id: 3,
            name: 'Beauty Reset',
            description: 'Full makeover including haircut, color, makeup, and styling',
            price: 300,
            services: ['Haircut', 'Hair Color', 'Makeup', 'Styling Consultation']
        },
        {
            id: 4,
            name: 'Monthly Maintenance',
            description: 'Regular manicure, pedicure, haircut, and facial (4 sessions)',
            price: 280,
            recurring: 'monthly'
        }
    ];

    res.json(packages);
});

// ==================== 404 ERROR HANDLER ====================
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// ==================== ERROR HANDLER ====================
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal server error' });
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✨ Luxe Salon Server running on port ${PORT}`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
