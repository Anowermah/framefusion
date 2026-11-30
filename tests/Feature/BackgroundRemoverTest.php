<?php

namespace Tests\Feature;

use App\Models\Campaign;
use App\Models\Category;
use App\Models\PlatformSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BackgroundRemoverTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        PlatformSetting::set('enable_ai_bg_removal', true, 'boolean');
    }

    public function test_bg_remover_page_renders_successfully(): void
    {
        $response = $this->get('/remove-bg');
        $response->assertStatus(200);
    }

    public function test_friendly_redirect_from_tools_route(): void
    {
        $response = $this->get('/tools/bg-remover');
        $response->assertRedirect('/remove-bg');
    }

    public function test_bg_remover_redirects_when_disabled_by_admin(): void
    {
        PlatformSetting::set('enable_ai_bg_removal', false, 'boolean');

        $response = $this->get('/remove-bg');
        $response->assertRedirect(route('campaigns.explore'));
    }

    public function test_frame_search_api_returns_campaigns(): void
    {
        $category = Category::create(['name' => 'Victory Day', 'slug' => 'victory-day']);
        $user = User::factory()->create();

        Campaign::create([
            'creator_id' => $user->id,
            'category_id' => $category->id,
            'title' => 'Victory Day Photo Frame',
            'title_bn' => 'বিজয় দিবস ফটো ফ্রেম',
            'slug' => 'victory-day-frame',
            'frame_url' => '/storage/frames/test.png',
            'status' => 'published',
            'visibility' => 'public',
            'tags' => 'victory,bangladesh',
        ]);

        $response = $this->getJson('/api/tools/frames-search?query=বিজয়');
        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['success', 'campaigns']);

        $campaigns = $response->json('campaigns');
        $this->assertNotEmpty($campaigns);
        $this->assertEquals('victory-day-frame', $campaigns[0]['slug']);
    }
}
