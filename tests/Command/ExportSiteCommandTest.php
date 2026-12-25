<?php

namespace App\Tests\Command;

use App\Command\ExportSiteCommand;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\AssetMapper\AssetMapperInterface;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;
use Symfony\Component\Filesystem\Filesystem;

final class ExportSiteCommandTest extends KernelTestCase
{
    private string $outputDir;

    protected function setUp(): void
    {
        $this->outputDir = sys_get_temp_dir().'/portfolio_export_'.bin2hex(random_bytes(4));
    }

    protected function tearDown(): void
    {
        (new Filesystem())->remove($this->outputDir);
        parent::tearDown();
    }

    public function testEveryLocalFileOfThePageIsExported(): void
    {
        self::assertSame(Command::SUCCESS, $this->export('test'));

        $html = file_get_contents($this->outputDir.'/index.html');
        preg_match_all('#(?<=["\s])/[\w./-]+\.\w+(?=["\s])#', $html, $matches);
        self::assertNotEmpty($matches[0]);
        foreach ($matches[0] as $path) {
            self::assertFileExists($this->outputDir.$path);
        }
        self::assertFileExists($this->outputDir.'/_headers');
        self::assertFileDoesNotExist($this->outputDir.'/index.php');
    }

    public function testExportIsRefusedInDev(): void
    {
        self::assertSame(Command::FAILURE, $this->export('dev'));
        self::assertDirectoryDoesNotExist($this->outputDir);
    }

    private function export(string $environment): int
    {
        $kernel = self::bootKernel();
        $command = new ExportSiteCommand(
            $kernel,
            self::getContainer()->get(AssetMapperInterface::class),
            new Filesystem(),
            $environment,
            $kernel->getProjectDir().'/public',
            $this->outputDir,
        );

        return $command(new SymfonyStyle(new ArrayInput([]), new BufferedOutput()));
    }
}
