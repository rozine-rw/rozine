import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorInvestorPerkController::confirm
* @see app/Http/Controllers/AuditorInvestorPerkController.php:20
* @route '/auditor/jobs/{assignment}/perks/{perk}/confirm'
*/
export const confirm = (args: { assignment: string | number, perk: string | number } | [assignment: string | number, perk: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

confirm.definition = {
    methods: ["post"],
    url: '/auditor/jobs/{assignment}/perks/{perk}/confirm',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorInvestorPerkController::confirm
* @see app/Http/Controllers/AuditorInvestorPerkController.php:20
* @route '/auditor/jobs/{assignment}/perks/{perk}/confirm'
*/
confirm.url = (args: { assignment: string | number, perk: string | number } | [assignment: string | number, perk: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            perk: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        perk: args.perk,
    }

    return confirm.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{perk}', parsedArgs.perk.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorInvestorPerkController::confirm
* @see app/Http/Controllers/AuditorInvestorPerkController.php:20
* @route '/auditor/jobs/{assignment}/perks/{perk}/confirm'
*/
confirm.post = (args: { assignment: string | number, perk: string | number } | [assignment: string | number, perk: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorInvestorPerkController::confirm
* @see app/Http/Controllers/AuditorInvestorPerkController.php:20
* @route '/auditor/jobs/{assignment}/perks/{perk}/confirm'
*/
const confirmForm = (args: { assignment: string | number, perk: string | number } | [assignment: string | number, perk: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorInvestorPerkController::confirm
* @see app/Http/Controllers/AuditorInvestorPerkController.php:20
* @route '/auditor/jobs/{assignment}/perks/{perk}/confirm'
*/
confirmForm.post = (args: { assignment: string | number, perk: string | number } | [assignment: string | number, perk: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
})

confirm.form = confirmForm

const AuditorInvestorPerkController = { confirm }

export default AuditorInvestorPerkController