import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
import photos from './photos'
/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
export const step = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: step.url(args, options),
    method: 'post',
})

step.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/visit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
step.url = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { assignment: args }
    }

    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
    }

    return step.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
step.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: step.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
const stepForm = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: step.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::step
* @see app/Http/Controllers/AuditorFlashVisitController.php:29
* @route '/auditor/jobs/{assignment}/visit'
*/
stepForm.post = (args: { assignment: string | number } | [assignment: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: step.url(args, options),
    method: 'post',
})

step.form = stepForm

const visit = {
    step: Object.assign(step, step),
    photos: Object.assign(photos, photos),
}

export default visit