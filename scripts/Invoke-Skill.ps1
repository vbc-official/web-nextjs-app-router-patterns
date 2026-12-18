<#
.SYNOPSIS
PowerShell runner for standalone skill repository web-nextjs-app-router-patterns.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/web-nextjs-app-router-patterns'
)

$ErrorActionPreference = 'Stop'
$SkillId = '002'
$SkillSlug = 'web-nextjs-app-router-patterns'
$RepoUrl = 'https://github.com/vbc-official/web-nextjs-app-router-patterns.git'

$RequiredInputs = @(
    @{ Field = 'Next.js Version & Runtime'; Detail = 'Exact Next.js version (14.x, 15.x, etc.) and target runtime (Node.js or Edge) for each route.' },
    @{ Field = 'Route & Layout Map'; Detail = 'URL hierarchy, shared layouts, parallel/intercepting route needs, and loading/error boundary requirements.' },
    @{ Field = 'Data & Auth Layer'; Detail = 'Database client or API endpoints, session verification mechanism, and per-user vs. public data classification.' },
    @{ Field = 'Caching & Freshness SLA'; Detail = 'Whether pages should be static, ISR-revalidated by time/tag, or dynamically rendered per request.' }
)
$Checklist = @(
    'App Router directory structure with clean Server/Client component separation.',
    'Streaming `<Suspense>` boundaries and matching `loading.tsx` / `error.tsx` segments.',
    'Schema-validated, auth-checked Server Actions with explicit cache invalidation tags.',
    'Verified `next build` output with zero server-only leaks and expected static/dynamic route flags.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Next.js App Router, Server Components, and Server Actions'
            Category = 'Frontend & Web Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
