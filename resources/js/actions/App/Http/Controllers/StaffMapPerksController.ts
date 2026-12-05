import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffMapPerksController::__invoke
* @see app/Http/Controllers/StaffMapPerksController.php:20
* @route '/admin/map-perks'
*/
const StaffMapPerksController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffMapPerksController.url(options),
    method: 'get',
})

StaffMapPerksController.definition = {
    methods: ["get","head"],
    url: '/admin/map-perks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffMapPerksController::__invoke
* @see app/Http/Controllers/StaffMapPerksController.php:20
* @route '/admin/map-perks'
*/
StaffMapPerksController.url = (options?: RouteQueryOptions) => {
    return StaffMapPerksController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffMapPerksController::__invoke
* @see app/Http/Controllers/StaffMapPerksController.php:20
* @route '/admin/map-perks'
*/
StaffMapPerksController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: StaffMapPerksController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMapPerksController::__invoke
* @see app/Http/Controllers/StaffMapPerksController.php:20
* @route '/admin/map-perks'
*/
StaffMapPerksController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: StaffMapPerksController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffMapPerksController::__invoke
* @see app/Http/Controllers/StaffMapPerksController.php:20
* @route '/admin/map-perks'
*/
const StaffMapPerksControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffMapPerksController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMapPerksController::__invoke
* @see app/Http/Controllers/StaffMapPerksController.php:20
* @route '/admin/map-perks'
*/
StaffMapPerksControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffMapPerksController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMapPerksController::__invoke
* @see app/Http/Controllers/StaffMapPerksController.php:20
* @route '/admin/map-perks'
*/
StaffMapPerksControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: StaffMapPerksController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

StaffMapPerksController.form = StaffMapPerksControllerForm

export default StaffMapPerksController