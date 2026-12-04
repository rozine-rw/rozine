import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffMessagingController::__invoke
* @see app/Http/Controllers/StaffMessagingController.php:25
* @route '/admin/messaging/history'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/messaging/history',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StaffMessagingController::__invoke
* @see app/Http/Controllers/StaffMessagingController.php:25
* @route '/admin/messaging/history'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffMessagingController::__invoke
* @see app/Http/Controllers/StaffMessagingController.php:25
* @route '/admin/messaging/history'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMessagingController::__invoke
* @see app/Http/Controllers/StaffMessagingController.php:25
* @route '/admin/messaging/history'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StaffMessagingController::__invoke
* @see app/Http/Controllers/StaffMessagingController.php:25
* @route '/admin/messaging/history'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMessagingController::__invoke
* @see app/Http/Controllers/StaffMessagingController.php:25
* @route '/admin/messaging/history'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StaffMessagingController::__invoke
* @see app/Http/Controllers/StaffMessagingController.php:25
* @route '/admin/messaging/history'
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
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
export const broadcast = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: broadcast.url(options),
    method: 'post',
})

broadcast.definition = {
    methods: ["post"],
    url: '/admin/messaging/broadcasts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
broadcast.url = (options?: RouteQueryOptions) => {
    return broadcast.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
broadcast.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: broadcast.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
const broadcastForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: broadcast.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffBroadcastController::__invoke
* @see app/Http/Controllers/StaffBroadcastController.php:29
* @route '/admin/messaging/broadcasts'
*/
broadcastForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: broadcast.url(options),
    method: 'post',
})

broadcast.form = broadcastForm

const messaging = {
    index: Object.assign(index, index),
    broadcast: Object.assign(broadcast, broadcast),
}

export default messaging