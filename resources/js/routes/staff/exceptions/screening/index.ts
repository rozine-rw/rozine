import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
export const confirm = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

confirm.definition = {
    methods: ["post"],
    url: '/admin/exceptions/screening/{match}/confirm',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
confirm.url = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return confirm.definition.url
            .replace('{match}', parsedArgs.match.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
confirm.post = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
const confirmForm = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffScreeningMatchController::__invoke
* @see app/Http/Controllers/StaffScreeningMatchController.php:25
* @route '/admin/exceptions/screening/{match}/confirm'
*/
confirmForm.post = (args: { match: string | number } | [match: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
})

confirm.form = confirmForm

const screening = {
    confirm: Object.assign(confirm, confirm),
}

export default screening