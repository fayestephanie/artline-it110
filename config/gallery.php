<?php

return [
    'endpoint' => 'https://openaccess-api.clevelandart.org/api/artworks/',
    'page_size' => 6,
    'cache_minutes' => 60,
    'stale_days' => 30,
    'offline' => env('GALLERY_OFFLINE', false),
    'benchmark' => env('GALLERY_BENCHMARK', false),
    'chapters' => [
        'tradition' => [
            'number' => '01', 'title' => 'Tradition & symbolism', 'period' => '1400–1799',
            'from' => 1400, 'to' => 1799,
            'headline' => 'The world, interpreted through images.',
            'description' => 'Begin with paintings made in societies shaped by faith, patronage, and inherited techniques. Compare the figures, landscapes, and symbols across cultures; no single painting tradition tells the whole story.',
            'prompt' => 'Look closely at the composition. What do the scale, symbols, and brushwork tell you about what mattered to the artist or audience?',
            'transition' => 'Next, look for how artists in the nineteenth century represented places, people and changing everyday life.',
        ],
        'observation' => [
            'number' => '02', 'title' => 'A changing eye', 'period' => '1800–1889',
            'from' => 1800, 'to' => 1889,
            'headline' => 'A closer look at the everyday.',
            'description' => 'Explore a century of landscapes, portraits and other paintings made amid dramatic social and artistic changes. Compare what artists observed and how they chose to render it; older traditions persisted alongside new ways of seeing.',
            'prompt' => 'Which detail makes a scene feel observed, imagined, or carefully arranged? Notice the light and viewpoint.',
            'transition' => 'In the final chapter, compare how artists used color, atmosphere, and form around the turn of the twentieth century.',
        ],
        'experiment' => [
            'number' => '03', 'title' => 'New possibilities', 'period' => '1890–1925',
            'from' => 1890, 'to' => 1925,
            'headline' => 'More than one way to see.',
            'description' => 'Finish with paintings from the turn of the twentieth century. Look for individual approaches to brushwork, perspective, color and subject matter. Some artists experimented while others continued established practices.',
            'prompt' => 'What would you borrow from one of these works for your own design? Write down your observations in your private journal.',
            'transition' => 'Your journey does not end here: revisit a chapter, compare works, and curate a record of what you discovered.',
        ],
    ],
];
