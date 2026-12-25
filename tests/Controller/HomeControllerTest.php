<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class HomeControllerTest extends WebTestCase
{
    public function testHomePageShowsEverySection(): void
    {
        $client = static::createClient();
        $crawler = $client->request('GET', '/');

        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Kévin Dias Ramalho');

        foreach ($crawler->filter('.scroll-nav a')->extract(['href']) as $target) {
            self::assertSelectorExists($target);
        }
    }
}
