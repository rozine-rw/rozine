import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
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

const perkPauses = {
    resume: Object.assign(resume, resume),
}

export default perkPauses