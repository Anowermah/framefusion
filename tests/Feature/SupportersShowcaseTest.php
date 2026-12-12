<?php

namespace Tests\Feature;

use App\Models\Campaign;
use App\Models\CampaignSupporter;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SupportersShowcaseTest extends TestCase
{
    use RefreshDatabase;

    protected User $creator;
    protected Category $category;
    protected Campaign $campaign;

    protected function setUp(): void
    {
        parent::setUp();

        $this->creator = User::factory()->create(['role' => 'user']);
        $this->category = Category::create([
            'name' => 'Celebration',
            'slug' => 'celebration',
        ]);

        $this->campaign = Campaign::create([
            'creator_id' => $this->creator->id,
            'category_id' => $this->category->id,
            'title' => 'Victory Day Campaign',
            'title_bn' => 'বিজয় দিবস ক্যাম্পেইন',
            'slug' => 'victory-day-test',
            'frame_url' => '/storage/frames/test.png',
            'status' => 'published',
            'visibility' => 'public',
            'enable_showcase' => true,
            'showcase_mode' => 'instant',
        ]);
    }

    public function test_supporter_can_opt_in_to_showcase_in_instant_mode(): void
    {
        // 1x1 transparent png base64
        $base64Png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

        $response = $this->postJson("/campaigns/{$this->campaign->id}/generate", [
            'name' => 'Tanvir Ahmed',
            'share_to_showcase' => true,
            'framed_photo_base64' => $base64Png,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('showcase_status', 'published');

        $this->assertDatabaseHas('campaign_supporters', [
            'campaign_id' => $this->campaign->id,
            'supporter_name' => 'Tanvir Ahmed',
            'status' => 'published',
        ]);
    }

    public function test_supporter_photo_enters_pending_status_in_approval_mode(): void
    {
        $this->campaign->update(['showcase_mode' => 'approval']);

        $base64Png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

        $response = $this->postJson("/campaigns/{$this->campaign->id}/generate", [
            'name' => 'Rahim Uddin',
            'share_to_showcase' => true,
            'framed_photo_base64' => $base64Png,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('showcase_status', 'pending');

        $this->assertDatabaseHas('campaign_supporters', [
            'campaign_id' => $this->campaign->id,
            'supporter_name' => 'Rahim Uddin',
            'status' => 'pending',
        ]);
    }

    public function test_supporter_photo_can_be_liked(): void
    {
        $supporter = CampaignSupporter::create([
            'campaign_id' => $this->campaign->id,
            'supporter_name' => 'Happy User',
            'status' => 'published',
            'photo_url' => '/storage/supporters/test.png',
            'likes_count' => 5,
        ]);

        $response = $this->postJson("/campaigns/{$this->campaign->id}/supporters/{$supporter->id}/like");

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('likes_count', 6);

        $this->assertEquals(6, $supporter->fresh()->likes_count);
    }

    public function test_supporter_can_upload_photo_via_form_data(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');

        $file = \Illuminate\Http\UploadedFile::fake()->image('framed_photo.jpg', 400, 400);

        $response = $this->post("/campaigns/{$this->campaign->id}/generate", [
            'supporter_name' => 'Binary Supporter',
            'share_to_showcase' => '1',
            'framed_photo' => $file,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('showcase_status', 'published');

        $this->assertDatabaseHas('campaign_supporters', [
            'campaign_id' => $this->campaign->id,
            'supporter_name' => 'Binary Supporter',
            'status' => 'published',
        ]);
    }

    public function test_get_supporters_api_returns_published_photos(): void
    {
        CampaignSupporter::create([
            'campaign_id' => $this->campaign->id,
            'supporter_name' => 'Showcase User',
            'status' => 'published',
            'photo_url' => '/storage/supporters/showcase.jpg',
            'likes_count' => 3,
        ]);

        $response = $this->getJson("/campaigns/{$this->campaign->id}/supporters");

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'supporters')
            ->assertJsonPath('supporters.0.supporter_name', 'Showcase User');
    }

    public function test_campaign_creator_can_approve_and_delete_supporter_photo(): void
    {
        $supporter = CampaignSupporter::create([
            'campaign_id' => $this->campaign->id,
            'supporter_name' => 'Pending User',
            'status' => 'pending',
            'photo_url' => '/storage/supporters/test.png',
        ]);

        // Status update by creator
        $response = $this->actingAs($this->creator)
            ->postJson("/campaigns/{$this->campaign->id}/supporters/{$supporter->id}/status", [
                'status' => 'published',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertEquals('published', $supporter->fresh()->status);

        // Delete by creator
        $deleteResponse = $this->actingAs($this->creator)
            ->deleteJson("/campaigns/{$this->campaign->id}/supporters/{$supporter->id}");

        $deleteResponse->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('campaign_supporters', [
            'id' => $supporter->id,
        ]);
    }

    public function test_same_user_or_guest_generating_multiple_times_updates_existing_entry_without_duplicates(): void
    {
        $base64Png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

        // Authenticated user submits twice -> only 1 supporter row should exist
        $this->actingAs($this->creator)
            ->postJson("/campaigns/{$this->campaign->id}/generate", [
                'supporter_name' => 'Creator One',
                'share_to_showcase' => true,
                'framed_photo_base64' => $base64Png,
            ])
            ->assertStatus(200);

        $this->actingAs($this->creator)
            ->postJson("/campaigns/{$this->campaign->id}/generate", [
                'supporter_name' => 'Creator One Updated',
                'share_to_showcase' => true,
                'framed_photo_base64' => $base64Png,
            ])
            ->assertStatus(200);

        $this->assertEquals(
            1,
            CampaignSupporter::where('campaign_id', $this->campaign->id)
                ->where('user_id', $this->creator->id)
                ->count()
        );
        $this->assertDatabaseHas('campaign_supporters', [
            'campaign_id' => $this->campaign->id,
            'user_id' => $this->creator->id,
            'supporter_name' => 'Creator One Updated',
        ]);
    }
}
