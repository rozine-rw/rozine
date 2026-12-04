import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
const StaffScreeningMatchController = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StaffScreeningMatchController.url(args, options),
    method: 'post',
})

StaffScreeningMatchController.definition = {
    methods: ["post"],
    url: '/admin/exceptions/screening/{match}/confirm',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
StaffScreeningMatchController.url = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { match: args }
    }

    if (Array.isArray(args)) {
        args = {
            match: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        match: args.match,
    }

    return StaffScreeningMatchController.definition.url
            .replace('{match}', parsedArgs.match.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
StaffScreeningMatchController.post = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StaffScreeningMatchController.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
const StaffScreeningMatchControllerForm = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: StaffScreeningMatchController.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
StaffScreeningMatchControllerForm.post = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: StaffScreeningMatchController.url(args, options),
    method: 'post',
})

StaffScreeningMatchController.form = StaffScreeningMatchControllerForm

export default StaffScreeningMatchController