import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::index
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:28
* @route '/admin/investors'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/investors',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::index
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:28
* @route '/admin/investors'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::index
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:28
* @route '/admin/investors'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::index
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:28
* @route '/admin/investors'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::index
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:28
* @route '/admin/investors'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::index
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:28
* @route '/admin/investors'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::index
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:28
* @route '/admin/investors'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::show
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:37
* @route '/admin/investors/{investor}'
*/
export const show = (args: { investor: string | number } | [investor: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/investors/{investor}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::show
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:37
* @route '/admin/investors/{investor}'
*/
show.url = (args: { investor: string | number } | [investor: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { investor: args }
    }

    if (Array.isArray(args)) {
        args = {
            investor: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        investor: args.investor,
    }

    return show.definition.url
            .replace('{investor}', parsedArgs.investor.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::show
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:37
* @route '/admin/investors/{investor}'
*/
show.get = (args: { investor: string | number } | [investor: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::show
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:37
* @route '/admin/investors/{investor}'
*/
show.head = (args: { investor: string | number } | [investor: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::show
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:37
* @route '/admin/investors/{investor}'
*/
const showForm = (args: { investor: string | number } | [investor: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::show
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:37
* @route '/admin/investors/{investor}'
*/
showForm.get = (args: { investor: string | number } | [investor: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffInvestorDirectoryController::show
* @see app/Http/Controllers/StaffInvestorDirectoryController.php:37
* @route '/admin/investors/{investor}'
*/
showForm.head = (args: { investor: string | number } | [investor: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

const investors = {
    index: Object.assign(index, index),
    show: Object.assign(show, show),
}

export default investors