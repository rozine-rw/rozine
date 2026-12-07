import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
const StaffBroadcastController = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StaffBroadcastController.url(options),
    method: 'post',
})

StaffBroadcastController.definition = {
    methods: ["post"],
    url: '/admin/messaging/broadcasts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
StaffBroadcastController.url = (options?: RouteQueryOptions) => {
    return StaffBroadcastController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
StaffBroadcastController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StaffBroadcastController.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
const StaffBroadcastControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: StaffBroadcastController.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
StaffBroadcastControllerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: StaffBroadcastController.url(options),
    method: 'post',
})

StaffBroadcastController.form = StaffBroadcastControllerForm

export default StaffBroadcastController