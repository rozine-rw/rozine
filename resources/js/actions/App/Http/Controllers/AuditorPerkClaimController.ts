import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
export const decide = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decide.url(args, options),
    method: 'post',
})

decide.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/perk-claims/{claim}/decide',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
decide.url = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            claim: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        claim: args.claim,
    }

    return decide.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{claim}', parsedArgs.claim.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
decide.post = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: decide.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
const decideForm = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: decide.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::decide
* @see app/Http/Controllers/AuditorPerkClaimController.php:22
* @route '/auditor/jobs/{assignment}/perk-claims/{claim}/decide'
*/
decideForm.post = (args: { assignment: string | number, claim: string | number } | [assignment: string | number, claim: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: decide.url(args, options),
    method: 'post',
})

decide.form = decideForm

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::resume
* @see app/Http/Controllers/AuditorPerkClaimController.php:31
* @route '/auditor/jobs/{assignment}/perk-pauses/{pause}/resume'
*/
export const resume = (args: { assignment: string | number, pause: string | number } | [assignment: string | number, pause: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resume.url(args, options),
    method: 'post',
})

resume.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/perk-pauses/{pause}/resume',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::resume
* @see app/Http/Controllers/AuditorPerkClaimController.php:31
* @route '/auditor/jobs/{assignment}/perk-pauses/{pause}/resume'
*/
resume.url = (args: { assignment: string | number, pause: string | number } | [assignment: string | number, pause: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            pause: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        pause: args.pause,
    }

    return resume.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{pause}', parsedArgs.pause.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::resume
* @see app/Http/Controllers/AuditorPerkClaimController.php:31
* @route '/auditor/jobs/{assignment}/perk-pauses/{pause}/resume'
*/
resume.post = (args: { assignment: string | number, pause: string | number } | [assignment: string | number, pause: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resume.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::resume
* @see app/Http/Controllers/AuditorPerkClaimController.php:31
* @route '/auditor/jobs/{assignment}/perk-pauses/{pause}/resume'
*/
const resumeForm = (args: { assignment: string | number, pause: string | number } | [assignment: string | number, pause: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resume.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorPerkClaimController::resume
* @see app/Http/Controllers/AuditorPerkClaimController.php:31
* @route '/auditor/jobs/{assignment}/perk-pauses/{pause}/resume'
*/
resumeForm.post = (args: { assignment: string | number, pause: string | number } | [assignment: string | number, pause: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resume.url(args, options),
    method: 'post',
})

resume.form = resumeForm

const AuditorPerkClaimController = { decide, resume }

export default AuditorPerkClaimController