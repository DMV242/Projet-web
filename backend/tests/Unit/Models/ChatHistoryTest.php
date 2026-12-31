<?php

namespace Tests\Unit\Models;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\MessageSource;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class ChatHistoryTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_a_conversation_keeps_its_messages_oldest_first(): void
    {
        $conversation = Conversation::factory()->create();
        Message::factory()->for($conversation)->count(3)->create();

        $messages = $conversation->messages()->orderBy('created_at')->get();

        $this->assertCount(3, $messages);
        $this->assertTrue($messages->every(fn (Message $message) => $message->conversation_id === $conversation->id));
    }

    public function test_an_answer_keeps_the_sources_that_built_it(): void
    {
        $answer = Message::factory()->answer()->create();
        $sources = MessageSource::factory()->count(2)->for($answer)->create();

        $this->assertSame(2, $answer->sources()->count());
        $this->assertTrue($sources->every(fn (MessageSource $source) => $source->message_id === $answer->id));
    }

    public function test_sources_are_ranked_by_similarity(): void
    {
        $answer = Message::factory()->answer()->create();
        MessageSource::factory()->for($answer)->create(['similarity' => 0.42]);
        MessageSource::factory()->for($answer)->create(['similarity' => 0.95]);

        $similarities = $answer->sources()->pluck('similarity');

        $this->assertSame([0.95, 0.42], $similarities->all());
    }
}
