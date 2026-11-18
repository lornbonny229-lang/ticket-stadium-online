<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\HomepageSection;
use App\Models\HomepageItem;

class HomepageContentSeeder extends Seeder
{
    public function run(): void
    {
        // =============================================
        // HOMEPAGE SECTIONS
        // =============================================

        HomepageSection::create([
            'section_key'   => 'hero',
            'title'         => 'Experience The Magic of Live Events',
            'subtitle'      => '🎫 Book Your Tickets Now',
            'description'   => 'Your gateway to unforgettable moments. Book premium stadium seats with instant confirmation and the best prices guaranteed.',
            'image_path'    => null,
            'buttons'       => [
                ['text' => '🎫 Browse Events', 'url' => '/events', 'style' => 'primary'],
                ['text' => 'Learn More', 'url' => '/register', 'style' => 'outline'],
            ],
            'display_order' => 1,
            'is_active'     => true,
        ]);

        HomepageSection::create([
            'section_key'   => 'about',
            'title'         => 'About EasyTicket',
            'subtitle'      => 'Cambodia\'s Premier Ticket Platform',
            'description'   => 'EasyTicket is Cambodia\'s premier online ticket booking system. With access to hundreds of events across the country, we make it easy to find, book, and enjoy live experiences. From athletics championships to football finals — we have it all.',
            'image_path'    => null,
            'buttons'       => [
                ['text' => 'View All Events', 'url' => '/events', 'style' => 'primary'],
            ],
            'display_order' => 2,
            'is_active'     => true,
        ]);

        HomepageSection::create([
            'section_key'   => 'services',
            'title'         => 'Why Choose Us',
            'subtitle'      => null,
            'description'   => 'We provide the best ticket booking experience with these great features.',
            'image_path'    => null,
            'buttons'       => [],
            'display_order' => 3,
            'is_active'     => true,
        ]);

        // =============================================
        // HOMEPAGE ITEMS — Services
        // =============================================

        HomepageItem::create([
            'section_type'  => 'services',
            'title'         => 'Easy Booking',
            'description'   => 'Book your tickets in just a few clicks. Fast, simple, and secure payment options available.',
            'image_path'    => null,
            'price'         => null,
            'category'      => null,
            'link_url'      => '/events',
            'link_text'     => 'Book Now',
            'display_order' => 1,
            'is_active'     => true,
        ]);

        HomepageItem::create([
            'section_type'  => 'services',
            'title'         => 'Best Seat Selection',
            'description'   => 'Choose from hundreds of seats with our interactive seat map. VIP, Regular — your choice.',
            'image_path'    => null,
            'price'         => null,
            'category'      => null,
            'link_url'      => '/events',
            'link_text'     => 'See Seats',
            'display_order' => 2,
            'is_active'     => true,
        ]);

        HomepageItem::create([
            'section_type'  => 'services',
            'title'         => 'Instant E-Tickets',
            'description'   => 'Get your tickets instantly via email with QR code. No printing needed — just scan and enter.',
            'image_path'    => null,
            'price'         => null,
            'category'      => null,
            'link_url'      => '/register',
            'link_text'     => 'Get Started',
            'display_order' => 3,
            'is_active'     => true,
        ]);

        // =============================================
        // HOMEPAGE ITEMS — Menu / Ticket Packages
        // =============================================

        HomepageItem::create([
            'section_type'  => 'menu',
            'title'         => 'Regular Seat',
            'description'   => 'Standard seating with great views of the action. Comfortable and affordable.',
            'image_path'    => null,
            'price'         => '25.00',
            'category'      => 'Standard',
            'link_url'      => '/events',
            'link_text'     => 'Book Now',
            'display_order' => 1,
            'is_active'     => true,
        ]);

        HomepageItem::create([
            'section_type'  => 'menu',
            'title'         => 'VIP Seat',
            'description'   => 'Premium seating with the best views, exclusive lounge access and complimentary drinks.',
            'image_path'    => null,
            'price'         => '50.00',
            'category'      => 'VIP',
            'link_url'      => '/events',
            'link_text'     => 'Book VIP',
            'display_order' => 2,
            'is_active'     => true,
        ]);

        HomepageItem::create([
            'section_type'  => 'menu',
            'title'         => 'Family Package',
            'description'   => '4 seats together in the family zone. Perfect for bringing the whole family to the event.',
            'image_path'    => null,
            'price'         => '80.00',
            'category'      => 'Package',
            'link_url'      => '/events',
            'link_text'     => 'Book Package',
            'display_order' => 3,
            'is_active'     => true,
        ]);

        HomepageItem::create([
            'section_type'  => 'menu',
            'title'         => 'Group Booking',
            'description'   => 'Book 10+ seats and get a special group discount. Ideal for corporate events and parties.',
            'image_path'    => null,
            'price'         => '200.00',
            'category'      => 'Group',
            'link_url'      => '/events',
            'link_text'     => 'Contact Us',
            'display_order' => 4,
            'is_active'     => true,
        ]);

        // =============================================
        // HOMEPAGE ITEMS — Testimonials
        // =============================================

        HomepageItem::create([
            'section_type'  => 'testimonials',
            'title'         => 'Sopheak Meas',
            'description'   => 'Booking was super easy! Got my tickets in seconds and the seat selection was amazing. Will definitely use this again for the next match.',
            'image_path'    => null,
            'price'         => null,
            'category'      => '5',
            'link_url'      => null,
            'link_text'     => null,
            'display_order' => 1,
            'is_active'     => true,
        ]);

        HomepageItem::create([
            'section_type'  => 'testimonials',
            'title'         => 'Dara Chan',
            'description'   => 'The QR code ticket worked perfectly at the gate. No queues, no hassle. Best ticketing platform in Cambodia!',
            'image_path'    => null,
            'price'         => null,
            'category'      => '5',
            'link_url'      => null,
            'link_text'     => null,
            'display_order' => 2,
            'is_active'     => true,
        ]);

        HomepageItem::create([
            'section_type'  => 'testimonials',
            'title'         => 'Sreymom Kok',
            'description'   => 'I love how I can see exactly which seats are available. Bought VIP tickets for the K-Pop festival and it was an unforgettable experience.',
            'image_path'    => null,
            'price'         => null,
            'category'      => '5',
            'link_url'      => null,
            'link_text'     => null,
            'display_order' => 3,
            'is_active'     => true,
        ]);
    }
}
