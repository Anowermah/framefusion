<?php

namespace Tests\Feature;

use App\Models\Advertisement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdvertisementTest extends TestCase
{
    use RefreshDatabase;

    public function test_active_advertisements_are_shared_via_inertia(): void
    {
        Advertisement::create([
            'title' => 'Popup Flash Offer',
            'slot' => 'popup_modal',
            'size_variant' => 'popup_square',
            'type' => 'image',
            'image_url' => '/storage/advertisements/test.jpg',
            'target_url' => 'https://example.com/offer',
            'is_active' => true,
        ]);

        Advertisement::create([
            'title' => 'Inactive Sidebar',
            'slot' => 'campaign_single_sidebar',
            'size_variant' => 'half_page',
            'type' => 'image',
            'is_active' => false,
        ]);

        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->has('active_ads.popup_modal', 1)
                 ->missing('active_ads.campaign_single_sidebar')
        );
    }

    public function test_admin_can_view_advertisements_index(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        Advertisement::create([
            'title' => 'Mega Billboard 11.11',
            'slot' => 'home_between_sections',
            'size_variant' => 'billboard_mega',
            'type' => 'image',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->get('/admin/advertisements');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) =>
            $page->component('Admin/Advertisements')
                ->has('advertisements', 1)
                ->has('slots')
                ->has('variants')
                ->has('stats')
        );
    }

    public function test_regular_user_cannot_access_ad_manager(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $response = $this->actingAs($user)->get('/admin/advertisements');
        $response->assertStatus(403);
    }

    public function test_admin_can_store_advertisement(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);

        $file = UploadedFile::fake()->image('ad_banner.png', 970, 250);

        $response = $this->actingAs($admin)->post('/admin/advertisements', [
            'title' => 'দারাজ মেগা ক্যাম্পেইন',
            'slot' => 'home_between_sections',
            'size_variant' => 'billboard_mega',
            'type' => 'image',
            'image_file' => $file,
            'target_url' => 'https://daraz.com.bd',
            'open_in_new_tab' => '1',
            'device_target' => 'all',
            'popup_delay_seconds' => '3',
            'popup_frequency' => 'once_per_session',
            'is_active' => '1',
            'order' => '1',
        ]);

        $response->assertSessionHas('success');
        $this->assertDatabaseHas('advertisements', [
            'title' => 'দারাজ মেগা ক্যাম্পেইন',
            'slot' => 'home_between_sections',
            'size_variant' => 'billboard_mega',
            'target_url' => 'https://daraz.com.bd',
            'is_active' => true,
        ]);
    }

    public function test_admin_can_update_advertisement(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $ad = Advertisement::create([
            'title' => 'Old Title',
            'slot' => 'header_top',
            'size_variant' => 'leaderboard_standard',
            'type' => 'image',
            'image_url' => '/storage/advertisements/old.png',
            'target_url' => 'https://old.com',
            'device_target' => 'desktop',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->post("/admin/advertisements/{$ad->id}", [
            'title' => 'New Leaderboard Title',
            'slot' => 'header_top',
            'size_variant' => 'leaderboard_super',
            'type' => 'image',
            'image_url' => '/storage/advertisements/new.png',
            'target_url' => 'https://new.com',
            'device_target' => 'all',
            'open_in_new_tab' => '1',
            'is_active' => '1',
        ]);

        $response->assertSessionHas('success');
        $this->assertDatabaseHas('advertisements', [
            'id' => $ad->id,
            'title' => 'New Leaderboard Title',
            'size_variant' => 'leaderboard_super',
            'target_url' => 'https://new.com',
        ]);
    }

    public function test_admin_can_toggle_advertisement_status(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $ad = Advertisement::create([
            'title' => 'Toggle Ad',
            'slot' => 'popup_modal',
            'size_variant' => 'popup_square',
            'type' => 'image',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->post("/admin/advertisements/{$ad->id}/toggle");
        $response->assertSessionHas('success');

        $this->assertFalse($ad->fresh()->is_active);

        $response = $this->actingAs($admin)->post("/admin/advertisements/{$ad->id}/toggle");
        $this->assertTrue($ad->fresh()->is_active);
    }

    public function test_admin_can_delete_advertisement(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $ad = Advertisement::create([
            'title' => 'Delete Me',
            'slot' => 'footer_sticky',
            'size_variant' => 'sticky_bottom_bar',
            'type' => 'image',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->delete("/admin/advertisements/{$ad->id}");
        $response->assertSessionHas('success');
        $this->assertDatabaseMissing('advertisements', ['id' => $ad->id]);
    }

    public function test_public_can_record_ad_impression(): void
    {
        $ad = Advertisement::create([
            'title' => 'View Track Ad',
            'slot' => 'popup_modal',
            'size_variant' => 'popup_portrait',
            'type' => 'image',
            'is_active' => true,
            'impressions_count' => 5,
        ]);

        $response = $this->postJson("/ads/{$ad->id}/impression");
        $response->assertStatus(200);
        $response->assertJson(['status' => 'ok']);

        $this->assertEquals(6, $ad->fresh()->impressions_count);
    }

    public function test_public_can_record_ad_click(): void
    {
        $ad = Advertisement::create([
            'title' => 'Click Track Ad',
            'slot' => 'explore_in_feed',
            'size_variant' => 'rect_large',
            'type' => 'image',
            'target_url' => 'https://example.com/target',
            'is_active' => true,
            'clicks_count' => 10,
        ]);

        $response = $this->postJson("/ads/{$ad->id}/click");
        $response->assertStatus(200);
        $response->assertJson([
            'status' => 'ok',
            'target_url' => 'https://example.com/target'
        ]);

        $this->assertEquals(11, $ad->fresh()->clicks_count);
    }

    public function test_ensure_table_exists_auto_creates_table(): void
    {
        \Illuminate\Support\Facades\Schema::dropIfExists('advertisements');
        $this->assertFalse(\Illuminate\Support\Facades\Schema::hasTable('advertisements'));

        Advertisement::ensureTableExists();

        $this->assertTrue(\Illuminate\Support\Facades\Schema::hasTable('advertisements'));
    }

    public function test_public_click_redirect(): void
    {
        $ad = Advertisement::create([
            'title' => 'Redirect Ad',
            'slot' => 'explore_in_feed',
            'size_variant' => 'rect_large',
            'type' => 'image',
            'target_url' => 'https://partner.com/special',
            'is_active' => true,
            'clicks_count' => 0,
        ]);

        $response = $this->get("/ads/{$ad->id}/go");
        $response->assertRedirect('https://partner.com/special');
        $this->assertEquals(1, $ad->fresh()->clicks_count);
    }

    public function test_audience_targeting_filters_ads_for_guests_and_users(): void
    {
        // 1. Guest ad
        Advertisement::create([
            'title' => 'Guest Promo',
            'slot' => 'popup_modal',
            'size_variant' => 'popup_square',
            'type' => 'image',
            'audience_target' => 'guests_only',
            'is_active' => true,
        ]);

        // 2. User only ad
        Advertisement::create([
            'title' => 'User Offer',
            'slot' => 'header_top',
            'size_variant' => 'leaderboard_standard',
            'type' => 'image',
            'audience_target' => 'users_only',
            'is_active' => true,
        ]);

        // 3. Creator only ad
        Advertisement::create([
            'title' => 'Creator Tools',
            'slot' => 'campaign_single_sidebar',
            'size_variant' => 'half_page',
            'type' => 'image',
            'audience_target' => 'creators_only',
            'is_active' => true,
        ]);

        // As Guest: Should only receive guest promo and all-audience ads
        $guestRes = $this->get('/');
        $guestRes->assertInertia(fn ($page) =>
            $page->has('active_ads.popup_modal', 1)
                 ->missing('active_ads.header_top')
                 ->missing('active_ads.campaign_single_sidebar')
        );

        // As Normal User: Should receive user offer, NOT guest promo, NOT creator tools
        $user = User::factory()->create(['role' => 'user']);
        $userRes = $this->actingAs($user)->get('/');
        $userRes->assertInertia(fn ($page) =>
            $page->has('active_ads.header_top', 1)
                 ->missing('active_ads.popup_modal')
                 ->missing('active_ads.campaign_single_sidebar')
        );

        // As Creator: Should receive creator tools AND user offer
        $creator = User::factory()->create(['role' => 'creator']);
        $creatorRes = $this->actingAs($creator)->get('/');
        $creatorRes->assertInertia(fn ($page) =>
            $page->has('active_ads.header_top', 1)
                 ->has('active_ads.campaign_single_sidebar', 1)
                 ->missing('active_ads.popup_modal')
        );
    }

    public function test_admin_can_store_ad_with_audience_and_skip_timer(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($admin)->post('/admin/advertisements', [
            'title' => 'নবান্নের হাট স্পেশাল পপআপ',
            'slot' => 'popup_modal',
            'size_variant' => 'popup_portrait',
            'type' => 'image',
            'image_url' => 'https://example.com/nabanna.jpg',
            'image_fit' => 'contain',
            'custom_width' => 600,
            'custom_height' => 700,
            'device_target' => 'all',
            'audience_target' => 'guests_only',
            'can_skip' => '1',
            'skip_timer_seconds' => '5',
            'popup_delay_seconds' => '2',
            'popup_frequency' => 'once_per_session',
            'is_active' => '1',
        ]);

        $response->assertSessionHas('success');
        $this->assertDatabaseHas('advertisements', [
            'title' => 'নবান্নের হাট স্পেশাল পপআপ',
            'audience_target' => 'guests_only',
            'image_fit' => 'contain',
            'can_skip' => true,
            'skip_timer_seconds' => 5,
            'custom_width' => 600,
            'custom_height' => 700,
        ]);
    }
}
