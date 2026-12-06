import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\BusinessWaitlistController::leave
* @see app/Http/Controllers/BusinessWaitlistController.php:16
* @route '/business/{business}/waitlist/leave'
*/
export const leave = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: leave.url(args, options),
    method: 'post',
})

leave.definition = {
    methods: ["post"],
    url: '/business/{business}/waitlist/leave',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BusinessWaitlistController::leave
* @see app/Http/Controllers/BusinessWaitlistController.php:16
* @route '/business/{business}/waitlist/leave'
*/
leave.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return leave.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessWaitlistController::leave
* @see app/Http/Controllers/BusinessWaitlistController.php:16
* @route '/business/{business}/waitlist/leave'
*/
leave.post = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: leave.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessWaitlistController::leave
* @see app/Http/Controllers/BusinessWaitlistController.php:16
* @route '/business/{business}/waitlist/leave'
*/
const leaveForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: leave.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessWaitlistController::leave
* @see app/Http/Controllers/BusinessWaitlistController.php:16
* @route '/business/{business}/waitlist/leave'
*/
leaveForm.post = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: leave.url(args, options),
    method: 'post',
})

leave.form = leaveForm

const BusinessWaitlistController = { leave }

export default BusinessWaitlistController