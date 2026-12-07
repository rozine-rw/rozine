import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorEngagementController::show
* @see app/Http/Controllers/AuditorEngagementController.php:52
* @route '/auditor/engagement/documents/{kind}'
*/
export const show = (args: { kind: string | number } | [kind: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/auditor/engagement/documents/{kind}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuditorEngagementController::show
* @see app/Http/Controllers/AuditorEngagementController.php:52
* @route '/auditor/engagement/documents/{kind}'
*/
show.url = (args: { kind: string | number } | [kind: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { kind: args }
    }

    if (Array.isArray(args)) {
        args = {
            kind: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        kind: args.kind,
    }

    return show.definition.url
            .replace('{kind}', parsedArgs.kind.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorEngagementController::show
* @see app/Http/Controllers/AuditorEngagementController.php:52
* @route '/auditor/engagement/documents/{kind}'
*/
show.get = (args: { kind: string | number } | [kind: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorEngagementController::show
* @see app/Http/Controllers/AuditorEngagementController.php:52
* @route '/auditor/engagement/documents/{kind}'
*/
show.head = (args: { kind: string | number } | [kind: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuditorEngagementController::show
* @see app/Http/Controllers/AuditorEngagementController.php:52
* @route '/auditor/engagement/documents/{kind}'
*/
const showForm = (args: { kind: string | number } | [kind: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorEngagementController::show
* @see app/Http/Controllers/AuditorEngagementController.php:52
* @route '/auditor/engagement/documents/{kind}'
*/
showForm.get = (args: { kind: string | number } | [kind: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorEngagementController::show
* @see app/Http/Controllers/AuditorEngagementController.php:52
* @route '/auditor/engagement/documents/{kind}'
*/
showForm.head = (args: { kind: string | number } | [kind: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

const documents = {
    show: Object.assign(show, show),
}

export default documents