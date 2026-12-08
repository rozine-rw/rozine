import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffPlatformPauseController::pause
* @see app/Http/Controllers/StaffPlatformPauseController.php:38
* @route '/admin/app-control/pauses'
*/
export const pause = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pause.url(options),
    method: 'post',
})

pause.definition = {
    methods: ["post"],
    url: '/admin/app-control/pauses',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::pause
* @see app/Http/Controllers/StaffPlatformPauseController.php:38
* @route '/admin/app-control/pauses'
*/
pause.url = (options?: RouteQueryOptions) => {
    return pause.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::pause
* @see app/Http/Controllers/StaffPlatformPauseController.php:38
* @route '/admin/app-control/pauses'
*/
pause.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pause.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::pause
* @see app/Http/Controllers/StaffPlatformPauseController.php:38
* @route '/admin/app-control/pauses'
*/
const pauseForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: pause.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::pause
* @see app/Http/Controllers/StaffPlatformPauseController.php:38
* @route '/admin/app-control/pauses'
*/
pauseForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: pause.url(options),
    method: 'post',
})

pause.form = pauseForm

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::resume
* @see app/Http/Controllers/StaffPlatformPauseController.php:48
* @route '/admin/app-control/pauses/{pause}/resume'
*/
export const resume = (args: { pause: string | number } | [pause: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resume.url(args, options),
    method: 'post',
})

resume.definition = {
    methods: ["post"],
    url: '/admin/app-control/pauses/{pause}/resume',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::resume
* @see app/Http/Controllers/StaffPlatformPauseController.php:48
* @route '/admin/app-control/pauses/{pause}/resume'
*/
resume.url = (args: { pause: string | number } | [pause: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { pause: args }
    }

    if (Array.isArray(args)) {
        args = {
            pause: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        pause: args.pause,
    }

    return resume.definition.url
            .replace('{pause}', parsedArgs.pause.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::resume
* @see app/Http/Controllers/StaffPlatformPauseController.php:48
* @route '/admin/app-control/pauses/{pause}/resume'
*/
resume.post = (args: { pause: string | number } | [pause: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resume.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::resume
* @see app/Http/Controllers/StaffPlatformPauseController.php:48
* @route '/admin/app-control/pauses/{pause}/resume'
*/
const resumeForm = (args: { pause: string | number } | [pause: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resume.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPlatformPauseController::resume
* @see app/Http/Controllers/StaffPlatformPauseController.php:48
* @route '/admin/app-control/pauses/{pause}/resume'
*/
resumeForm.post = (args: { pause: string | number } | [pause: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resume.url(args, options),
    method: 'post',
})

resume.form = resumeForm

const platform = {
    pause: Object.assign(pause, pause),
    resume: Object.assign(resume, resume),
}

export default platform