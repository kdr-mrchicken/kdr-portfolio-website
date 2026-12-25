<?php

namespace App\Command;

use Symfony\Component\AssetMapper\AssetMapperInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\HttpKernelInterface;

#[AsCommand(name: 'app:export-site', description: 'Export the site as static files, for a host that does not run PHP')]
final class ExportSiteCommand
{
    /** URL path => exported file. Add a line for each new page. */
    private const array PAGES = [
        '/' => 'index.html',
    ];

    public function __construct(
        private readonly HttpKernelInterface $kernel,
        private readonly AssetMapperInterface $assetMapper,
        private readonly Filesystem $filesystem,
        #[Autowire('%kernel.environment%')]
        private readonly string $environment,
        #[Autowire('%kernel.project_dir%/public')]
        private readonly string $publicDir,
        #[Autowire('%kernel.project_dir%/dist')]
        private readonly string $outputDir,
    ) {
    }

    public function __invoke(SymfonyStyle $io): int
    {
        // The dev environment adds the debug toolbar to every page.
        if ('dev' === $this->environment) {
            $io->error('Run "composer export-site" to export the site in the prod environment.');

            return Command::FAILURE;
        }

        // Render every page before the previous export is deleted.
        $pages = [];
        foreach (self::PAGES as $path => $file) {
            $response = $this->kernel->handle(Request::create($path));
            if (200 !== $response->getStatusCode()) {
                $io->error(\sprintf('The page "%s" returned the status code %d.', $path, $response->getStatusCode()));

                return Command::FAILURE;
            }
            $pages[$file] = $response->getContent();
        }

        $this->filesystem->remove($this->outputDir);
        $this->filesystem->mkdir($this->outputDir);

        foreach (new \FilesystemIterator($this->publicDir) as $item) {
            if ($item->isFile() && 'php' !== $item->getExtension()) {
                $this->filesystem->copy($item->getPathname(), $this->outputDir.'/'.$item->getFilename());
            }
        }

        $html = implode('', $pages);
        $assetCount = 0;
        foreach ($this->assetMapper->allAssets() as $asset) {
            if (!str_contains($html, $asset->publicPath)) {
                continue;
            }
            $target = $this->outputDir.$asset->publicPath;
            // "content" is null when AssetMapper did not change the source file.
            if (null === $asset->content) {
                $this->filesystem->copy($asset->sourcePath, $target);
            } else {
                $this->filesystem->dumpFile($target, $asset->content);
            }
            ++$assetCount;
        }

        foreach ($pages as $file => $content) {
            $this->filesystem->dumpFile($this->outputDir.'/'.$file, $content);
        }

        $io->success(\sprintf('%d page(s) and %d asset(s) exported to %s', \count($pages), $assetCount, $this->outputDir));

        return Command::SUCCESS;
    }
}
